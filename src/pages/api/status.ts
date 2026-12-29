import { identity } from '../../config/site';

export const prerender = false;

const sharedCacheSeconds = 3;
const iconCacheDuration = 6 * 60 * 60 * 1000;
const missingIconCacheDuration = 5 * 60 * 1000;
// Discord was busy or slow, which says nothing about the game having an icon.
const failedIconCacheDuration = 15 * 1000;
// Nobody should be left waiting because Lanyard or Discord is slow.
const statusTimeout = 6000;
const iconTimeout = 2500;

// The rules in public/_headers only cover files, so this one is repeated here.
const jsonHeaders = { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' };
const cacheHeaders = {
  'Cache-Control': `public, max-age=2, s-maxage=${sharedCacheSeconds}, stale-while-revalidate=0`,
};
let localCache: { expiresAt: number; body: string } | null = null;
const applicationIconCache = new Map<string, { expiresAt: number; url: string }>();

type RawDiscordActivity = {
  application_id?: string;
  assets?: {
    large_image?: string;
    small_image?: string;
    large_text?: string;
    small_text?: string;
  };
  buttons?: string[];
  details?: string;
  emoji?: { name?: string; id?: string; animated?: boolean };
  metadata?: { button_urls?: string[] };
  name?: string;
  party?: { size?: number[] };
  state?: string;
  timestamps?: { start?: number; end?: number };
  type?: number;
  url?: string;
};

type RawSpotify = {
  album?: string;
  album_art_url?: string;
  artist?: string;
  song?: string;
  timestamps?: { start?: number; end?: number };
};

function getHttpsUrl(value?: string) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function getDiscordAssetUrl(applicationId?: string, asset?: string) {
  if (!asset) return '';
  if (/^https?:\/\//i.test(asset)) return '';
  if (asset.startsWith('mp:')) {
    const url = getHttpsUrl(`https://media.discordapp.net/${asset.slice(3)}`);
    return url && new URL(url).hostname === 'media.discordapp.net' ? url : '';
  }
  if (/^\d+$/.test(applicationId ?? '')) {
    return `https://cdn.discordapp.com/app-assets/${applicationId}/${encodeURIComponent(asset)}.png`;
  }
  return '';
}

async function getDiscordApplicationIconUrl(applicationId?: string) {
  const id = applicationId ?? '';
  if (!/^\d+$/.test(id)) return '';
  const cached = applicationIconCache.get(id);
  if (cached && cached.expiresAt > Date.now()) return cached.url;

  try {
    const response = await fetch(`https://discord.com/api/v10/applications/${id}/rpc`, {
      signal: AbortSignal.timeout(iconTimeout),
      // Cloudflare remembers good answers for everyone, so Discord is hardly ever asked twice.
      cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': iconCacheDuration / 1000, '300-599': -1 } },
    } as RequestInit);
    if (!response.ok) {
      console.warn(`Discord application metadata returned ${response.status} for ${id}`);
      applicationIconCache.set(id, {
        url: '',
        expiresAt: Date.now() + (response.status === 404 ? missingIconCacheDuration : failedIconCacheDuration),
      });
      return '';
    }

    const application = await response.json() as { id?: string; icon?: string | null };
    if (application.id !== id || !application.icon || !/^(?:a_)?[a-f0-9]+$/i.test(application.icon)) {
      applicationIconCache.set(id, {
        url: '',
        expiresAt: Date.now() + missingIconCacheDuration,
      });
      return '';
    }

    const extension = application.icon.startsWith('a_') ? 'gif' : 'png';
    const url = `https://cdn.discordapp.com/app-icons/${id}/${application.icon}.${extension}?size=128`;
    applicationIconCache.set(id, {
      url,
      expiresAt: Date.now() + iconCacheDuration,
    });
    return url;
  } catch (error) {
    console.warn(`Discord application icon unavailable for ${id}`, error);
    applicationIconCache.set(id, {
      url: '',
      expiresAt: Date.now() + failedIconCacheDuration,
    });
    return '';
  }
}

function normalizeActivity(activity: RawDiscordActivity, imageOverride = '') {
  const type = typeof activity.type === 'number' ? activity.type : -1;
  const largeImageAsset = activity.assets?.large_image ?? activity.assets?.small_image;
  const emojiImage = activity.emoji?.id && /^\d+$/.test(activity.emoji.id)
    ? `https://cdn.discordapp.com/emojis/${activity.emoji.id}.${activity.emoji.animated ? 'gif' : 'png'}?size=32`
    : '';
  return {
    source: 'discord',
    name: activity.name ?? (type === 4 ? 'Custom Status' : 'Discord activity'),
    type,
    details: activity.details ?? '',
    state: activity.state ?? '',
    url: getHttpsUrl(activity.url),
    image: getDiscordAssetUrl(activity.application_id, largeImageAsset)
      || getHttpsUrl(largeImageAsset)
      || getHttpsUrl(imageOverride),
    smallImage: getDiscordAssetUrl(activity.application_id, activity.assets?.small_image)
      || getHttpsUrl(activity.assets?.small_image),
    imageText: activity.assets?.large_text ?? '',
    smallImageText: activity.assets?.small_text ?? '',
    emoji: activity.emoji?.name ?? '',
    emojiImage,
    timestamps: {
      start: typeof activity.timestamps?.start === 'number' && Number.isFinite(activity.timestamps.start)
        ? activity.timestamps.start
        : null,
      end: typeof activity.timestamps?.end === 'number' && Number.isFinite(activity.timestamps.end)
        ? activity.timestamps.end
        : null,
    },
    partySize: Array.isArray(activity.party?.size) ? activity.party.size.slice(0, 2) : [],
    buttons: Array.isArray(activity.buttons)
      ? activity.buttons.slice(0, 2).map((label, index) => ({
          label,
          url: getHttpsUrl(activity.metadata?.button_urls?.[index]),
        }))
      : [],
  };
}

async function normalizeDiscordActivity(activity: RawDiscordActivity) {
  const normalized = normalizeActivity(activity);
  if (normalized.type === 0 && !normalized.image) {
    normalized.image = await getDiscordApplicationIconUrl(activity.application_id);
  }
  return normalized;
}

type LanyardData = {
  discord_status?: string;
  activities?: RawDiscordActivity[];
  spotify?: RawSpotify | null;
};

export async function normalizeLanyardData(data: LanyardData) {
  const activities = Array.isArray(data.activities)
    ? await Promise.all(data.activities.map((activity: RawDiscordActivity) => normalizeDiscordActivity(activity)))
    : [];
  const spotify = data.spotify;

  if (spotify) {
    const spotifyActivity = {
      ...normalizeActivity({
        name: spotify.song || 'Spotify',
        type: 2,
        details: spotify.artist,
        state: spotify.album,
        timestamps: spotify.timestamps,
      }, getHttpsUrl(spotify.album_art_url)),
      source: 'spotify',
    };
    const existingSpotifyIndex = activities.findIndex((activity: { name: string }) =>
      activity.name.toLowerCase() === 'spotify',
    );
    if (existingSpotifyIndex === -1) activities.push(spotifyActivity);
    else activities[existingSpotifyIndex] = { ...activities[existingSpotifyIndex], ...spotifyActivity };
  }

  return {
    status: data.discord_status ?? 'offline',
    activities,
  };
}

async function getDiscordStatus() {
  const response = await fetch(`https://api.lanyard.rest/v1/users/${identity.discordId}`, { signal: AbortSignal.timeout(statusTimeout) });
  if (!response.ok) throw new Error(`Lanyard returned ${response.status}`);

  const payload = await response.json() as { success?: boolean; data?: LanyardData };
  if (payload.success !== true || !payload.data) throw new Error('Lanyard returned an invalid status payload');
  return normalizeLanyardData(payload.data);
}

export async function GET({ locals }: { locals: App.Locals }) {
  // `caches.default` only exists on Cloudflare, so the standard types don't know about it.
  const cache = typeof caches !== 'undefined'
    ? (caches as CacheStorage & { default?: Cache }).default
    : undefined;
  const ctx = (locals as App.Locals & {
    cfContext?: { waitUntil: (promise: Promise<unknown>) => void };
  }).cfContext;
  const cacheKey = new Request('https://status-cache.local/api/status?version=7');

  if (cache) {
    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      const headers = new Headers(cachedResponse.headers);
      headers.set('Cache-Control', cacheHeaders['Cache-Control']);
      headers.set('X-Status-Cache', 'hit');
      return new Response(cachedResponse.body, {
        status: cachedResponse.status,
        statusText: cachedResponse.statusText,
        headers,
      });
    }
  } else if (localCache && localCache.expiresAt > Date.now()) {
    return new Response(localCache.body, {
      headers: { ...cacheHeaders, ...jsonHeaders, 'X-Status-Cache': 'hit' },
    });
  }

  let discord: Awaited<ReturnType<typeof getDiscordStatus>>;
  try {
    discord = await getDiscordStatus();
  } catch (error) {
    console.error('Discord status request failed', error);
    return new Response(JSON.stringify({ error: 'Discord status is temporarily unavailable' }), {
      status: 503,
      headers: { 'Cache-Control': 'no-store', ...jsonHeaders },
    });
  }

  const body = JSON.stringify({ discord });
  const response = new Response(body, {
    headers: { ...cacheHeaders, ...jsonHeaders, 'X-Status-Cache': 'miss' },
  });

  if (cache) {
    const cacheResponse = response.clone();
    cacheResponse.headers.set('Cache-Control', `public, max-age=${sharedCacheSeconds}`);
    const cachePromise = cache.put(cacheKey, cacheResponse);
    if (ctx) ctx.waitUntil(cachePromise);
    else await cachePromise;
  } else {
    localCache = { body, expiresAt: Date.now() + sharedCacheSeconds * 1000 };
  }

  return response;
}
