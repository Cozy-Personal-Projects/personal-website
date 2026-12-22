import { expect, test } from 'vitest';
import { discordEmbed, embedJson } from '../src/utils/discord-embed';

const card = {
  pictures: [{ url: 'https://example.com/a.jpg', description: 'A' }],
  title: 'Title', url: 'https://example.com/', text: 'Text',
  buttons: [{ label: 'Open', url: 'https://example.com/', emoji: '🔥' }],
};

test('has a single container with link buttons that use only allowed keys', () => {
  const { component } = discordEmbed(card);
  expect(component.type).toBe(17);
  const row = component.components.at(-1) as { components: Record<string, unknown>[] };
  expect(row.components).toEqual([{ type: 2, style: 5, label: 'Open', url: 'https://example.com/', emoji: { name: '🔥' } }]);
});

test('text cannot close the script tag it sits in', () => {
  const json = embedJson(discordEmbed({ ...card, text: '</script><b>' }));
  expect(json).not.toContain('<');
  expect(JSON.parse(json).component.components[1].content).toContain('</script><b>');
});
