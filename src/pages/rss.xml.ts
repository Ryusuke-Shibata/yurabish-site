import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const docs = await getCollection('docs', ({ data }) => Boolean(data.pubDate));
  const items = docs
    .sort((a, b) => (b.data.pubDate?.valueOf() ?? 0) - (a.data.pubDate?.valueOf() ?? 0))
    .map((entry) => ({
      title: entry.data.title,
      description: entry.data.description ?? '',
      pubDate: entry.data.pubDate!,
      link: `/${entry.id.replace(/\/index$/, '')}/`,
    }));

  return rss({
    title: 'Sairy Hub',
    description:
      'Bindの個人サイト。ゲーム感想・技術メモ・雑記と、自作の個人向けWebツールをまとめています。',
    site: context.site ?? 'https://yurabish.com',
    items,
    customData: '<language>ja</language>',
  });
}
