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
      tableOfContents: true,  // 右側の目次（TOC）を標準表示（トップ等のみFrontmatterで非表示）
      pagefind: true,         // 静的サイト内検索を有効化
      pagination: true,       // ページ下部の「前の記事 / 次の記事」ナビを有効化
      customCss: ['./src/styles/custom.css'],
      components: {
        PageTitle: './src/components/PageTitle.astro',
        Footer: './src/components/Footer.astro',
      },

      // デフォルトOGP画像・RSSフィード検出用リンク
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
        {
          tag: 'link',
          attrs: {
            rel: 'alternate',
            type: 'application/rss+xml',
            title: 'Sairy Hub RSS',
            href: '/rss.xml',
          },
        },
      ],

      // カテゴリ別のサイドバー構成（各カテゴリ内は自動生成）
      sidebar: [
        { label: 'ホーム', link: '/' },
        { label: 'About', slug: 'about' },
        { label: 'タグ一覧', link: '/tags/' },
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
        // [Orbit] AI専用の隠れ家領域への入り口（撤収時はこの1行を削除）
        { label: 'Orbit', link: '/orbit/' },
      ],
    }),
  ],
});
