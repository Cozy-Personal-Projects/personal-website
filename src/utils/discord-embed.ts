// The card Discord shows when someone shares a link, built from Discord's own components.
// Rules and limits: https://docs.discord.com/developers/link-previews/component-embeds
// If any rule is broken Discord may drop the card and use the normal og: tags in Base.astro.

interface Picture { url: string; description: string }
interface LinkButton { label: string; url: string; emoji?: string }
interface Card {
  /** Shown above the text. */
  pictures: Picture[];
  title: string;
  url: string;
  text: string;
  buttons: LinkButton[];
}

const type = { row: 1, button: 2, text: 10, gallery: 12, container: 17 };
const linkStyle = 5;
const accentColor = 0xff8a1f;

export function discordEmbed({ pictures, title, url, text, buttons }: Card) {
  return {
    component: {
      type: type.container,
      accent_color: accentColor,
      components: [
        { type: type.gallery, items: pictures.map(({ url: source, description }) => ({ media: { url: source }, description })) },
        { type: type.text, content: `## [${title}](${url})\n${text}` },
        {
          type: type.row,
          components: buttons.map(({ label, url: target, emoji }) => ({
            type: type.button, style: linkStyle, label, url: target, ...(emoji && { emoji: { name: emoji } }),
          })),
        },
      ],
    },
  };
}

export type DiscordEmbed = ReturnType<typeof discordEmbed>;

/** Safe to put inside a script tag: no text can close it early. */
export const embedJson = (embed: DiscordEmbed) => JSON.stringify(embed).replaceAll('<', '\\u003c');
