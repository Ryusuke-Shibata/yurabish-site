import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://yurabish.com',
  integrations: [
    starlight({
      title: 'Sairy Hub',
      description: 'Bindの個人サイト。ゲーム感想・技術メモ・雑記と、自作の個人向けWebツールをまとめています。',
      defaultLocale: 'root',
      locales: {
        root: {
          label: '日本語',
          lang: 'ja',
        },
      },
      tableOfContents: false, // 右側の目次を非表示
      pagefind: false,        // 検索バー（Search）を非表示
      pagination: false,      // ページ下部の「前の記事 / 次の記事」リンクを非表示

      // デフォルトOGP画像（SNS共有時のカード表示用）
      head: [
        {
          tag: 'meta',
          attrs: {
            property: 'og:image',
            content: 'https://yurabish.com/og-default.png',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:image',
            content: 'https://yurabish.com/og-default.png',
          },
        },
      ],

      // カテゴリ別のサイドバー構成（各カテゴリ内は自動生成）
      sidebar: [
        { label: 'ホーム', link: '/' },
        { label: 'About', slug: 'about' },
        {
          label: 'Webツール',
          items: [{ autogenerate: { directory: 'tools' } }],
        },
        {
          label: '技術メモ',
          items: [{ autogenerate: { directory: 'tech' } }],
        },
        {
          label: 'ゲーム感想',
          items: [{ autogenerate: { directory: 'review' } }],
        },
        {
          label: '雑記・体験記',
          items: [{ autogenerate: { directory: 'thoughts' } }],
        },
      ],
    }),
  ],
});
