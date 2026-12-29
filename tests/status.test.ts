import { afterEach, describe, expect, test, vi } from 'vitest';
import { normalizeLanyardData } from '../src/pages/api/status';

describe('normalizeLanyardData', () => {
  test('keeps a Discord activity and rejects a non-https url', async () => {
    const result = await normalizeLanyardData({
      discord_status: 'online',
      activities: [{
        application_id: '123',
        name: 'Game',
        type: 0,
        assets: { large_image: 'cover' },
        url: 'javascript:alert(1)',
        timestamps: { start: 1000, end: 2000 },
      }],
    });

    expect(result.status).toBe('online');
    expect(result.activities).toHaveLength(1);
    expect(result.activities[0].name).toBe('Game');
    expect(result.activities[0].image).toBe('https://cdn.discordapp.com/app-assets/123/cover.png');
    expect(result.activities[0].url).toBe('');
    expect(result.activities[0].timestamps).toEqual({ start: 1000, end: 2000 });
  });

  test('adds Spotify and replaces the Spotify activity from Discord', async () => {
    const result = await normalizeLanyardData({
      discord_status: 'idle',
      activities: [{ name: 'Spotify', type: 2, details: 'wrong artist' }],
      spotify: {
        song: 'Papercut',
        artist: 'Linkin Park',
        album: 'Hybrid Theory',
        album_art_url: 'https://i.scdn.co/image/abc',
        timestamps: { start: 1, end: 2 },
      },
    });

    expect(result.activities).toHaveLength(1);
    expect(result.activities[0]).toMatchObject({
      source: 'spotify',
      name: 'Papercut',
      details: 'Linkin Park',
      state: 'Hybrid Theory',
      image: 'https://i.scdn.co/image/abc',
    });
  });

  test('drops an http button url and a non-numeric emoji id', async () => {
    const result = await normalizeLanyardData({
      discord_status: 'dnd',
      activities: [{
        name: 'Custom',
        type: 4,
        state: 'hello',
        emoji: { id: 'not-a-number', name: 'wave' },
        buttons: ['Join'],
        metadata: { button_urls: ['http://example.com'] },
      }],
    });

    expect(result.activities[0].emojiImage).toBe('');
    expect(result.activities[0].buttons).toEqual([{ label: 'Join', url: '' }]);
  });

  test('handles an empty payload', async () => {
    const result = await normalizeLanyardData({});
    expect(result).toEqual({ status: 'offline', activities: [] });
  });
});

describe('game icons', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  const iconOf = async (id: string) => (await normalizeLanyardData({ activities: [{ application_id: id, name: 'Game', type: 0 }] })).activities[0].image;
  const found = (id: string) => Response.json({ id, icon: 'abc123' });

  test('asks again soon when Discord is busy', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetch = vi.fn().mockResolvedValueOnce(new Response('', { status: 429 })).mockRejectedValueOnce(new Error('timed out')).mockResolvedValueOnce(found('501'));
    vi.stubGlobal('fetch', fetch);
    expect(await iconOf('501')).toBe('');
    vi.advanceTimersByTime(16_000);
    expect(await iconOf('501')).toBe('');
    vi.advanceTimersByTime(16_000);
    expect(await iconOf('501')).toBe('https://cdn.discordapp.com/app-icons/501/abc123.png?size=128');
    expect(await iconOf('501')).not.toBe('');
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  test("doesn't keep asking about a game that has no icon", async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockImplementation(async () => Response.json({ id: '502', icon: null }));
    vi.stubGlobal('fetch', fetch);
    expect(await iconOf('502')).toBe('');
    vi.advanceTimersByTime(60_000);
    expect(await iconOf('502')).toBe('');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
