// A short summary of the site for AI tools, see https://llmstxt.org. Made from the same words as the
// pages, so it never needs updating by hand.
import { getCollection } from 'astro:content';
import { identity, pageText } from '../config/site';

export const prerender = true;

export async function GET({ site }: { site: URL }) {
  const link = (text: string, path: string) => `[${text}](${new URL(path, site).href})`;
  const stories = (await getCollection('stories')).sort((a, b) => a.data.order - b.data.order);
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

  const text = `# ${identity.name}

> ${pageText.pageDescription}

${pageText.about.paragraphs.join('\n\n')}

## Pages

- ${link('Home', '/')}: who I am, everything I’ve made and how to reach me
${stories.map(({ id, data }) => `- ${link(data.title, `/stuff/${id}/`)}: ${data.description}`).join('\n')}

## Projects

${projects.map(({ id, data }) => `- ${link(data.title, `/#${id}`)}: ${data.kind}, ${data.year}. ${data.note}`).join('\n')}

## Contact

- [Discord](${identity.discordProfile}): the fastest way to reach me
- ${link('Say hi', '/#contact')}: other ways to get in touch
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
