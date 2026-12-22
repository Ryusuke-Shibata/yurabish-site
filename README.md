# Sairy Hub

Bind の個人サイト（https://yurabish.com）のリポジトリです。  
**Astro + Starlight + Cloudflare Pages** を用いた軽量な静的サイトで、ゲーム感想・技術メモ・雑記と、1ファイル完結の個人向け Web ツールを公開しています。

## 技術スタック

- **フレームワーク**: Astro + Starlight
- **ホスティング**: Cloudflare Pages（`main` ブランチへのプッシュで自動デプロイ）
- **配信機能**: Sitemap（`@astrojs/sitemap`）、RSS（`@astrojs/rss`）、セキュリティヘッダー（`public/_headers`）
- **品質チェック**: `@astrojs/check` + TypeScript + GitHub Actions CI

## ディレクトリ構成

```text
.
├── .github/workflows/ci.yml  # Push / PR 時の型チェック＆ビルド検証
├── public/
│   ├── _headers              # Cloudflare Pages セキュリティ・キャッシュヘッダー
│   ├── favicon.svg           # サイトアイコン
│   ├── og-default.png        # デフォルト OGP 画像
│   ├── robots.txt            # クローラー向け Sitemap 案内
│   └── tools/                # 個人向け Web ツール本体（原則 1 ファイル完結）
├── src/
│   ├── assets/               # 記事内で利用する最適化対象画像
│   ├── components/           # RecentPosts / PageTitle などのカスタムコンポーネント
│   ├── content/docs/         # 記事本体（review / tech / thoughts / tools）
│   ├── pages/rss.xml.ts      # RSS フィード生成
│   ├── styles/custom.css     # 配色・タイポグラフィ調整
│   └── content.config.ts     # コンテンツスキーマ（pubDate / updatedDate / tags）
├── astro.config.mjs
└── GEMINI.md                 # ワークスペース開発ルール
```

## 開発コマンド

| コマンド | 用途 |
| :--- | :--- |
| `npm install` | 依存パッケージのインストール |
| `npm run dev` | ローカル開発サーバ起動（http://localhost:4321） |
| `npm run check` | Astro / TypeScript の型・コンテンツチェック |
| `npm run build` | 本番用静的ファイルを `dist/` へビルド |
| `npm run preview` | ビルド成果物のローカルプレビュー |

## 記事・Webツールの追加ルール

- **記事**: `src/content/docs/<カテゴリ>/<ケバブケース名>.md` に作成し、`title` / `description` / `pubDate`（任意で `tags`・`tableOfContents`）を Frontmatter に記載します。
- **Webツール**: 解説記事のルート（`/tools/<アプリ名>/`）と衝突しないよう、本体は原則 `public/tools/<アプリ名>-app/index.html` に 1 ファイル完結で配置し、解説記事を `src/content/docs/tools/<アプリ名>.md` に作成します。
