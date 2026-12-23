---
title: "Sairy Hub 構成・運用ログ"
description: "Astro + Starlight と Cloudflare Pages で構築・運用している Sairy Hub の現在の構成と、初期構築から継続改善までの更新ログ。"
pubDate: 2026-12-24
tags: [Astro, Starlight, Cloudflare Pages, セキュリティ, CI]
---

個人サイト **Sairy Hub**（`https://yurabish.com`）のシステム構成と、初期構築からこれまでの改善・運用履歴を1本にまとめたログです。新しい更新を上に追記していく形式で管理しています。

---

## 1. 現在の構成

### 技術スタック・ホスティング
* **SSG (Static Site Generator)**: Astro + Starlight テーマ
* **ホスティング**: Cloudflare Pages（GitHub `main` ブランチ連携による自動デプロイ）
* **独自ドメイン**: `yurabish.com`
* **品質チェック（CI）**: GitHub Actions（Push / PR 時に `npm run check`・`npm run build` を自動実行）
* **配信・SEO 機能**: 日本語ロケール（`lang="ja"`）、Sitemap（`@astrojs/sitemap`）、RSS（`/rss.xml`）、Pagefind 静的サイト内検索、デフォルト OGP 画像、日本語カスタム 404、`public/robots.txt`、`public/_headers`、`public/_redirects`

### ディレクトリ・ファイル運用方針
```text
.
├── .github/workflows/ci.yml  # Push / PR 時の型チェック＆ビルド検証
├── public/
│   ├── _headers              # Cloudflare Pages セキュリティ＆キャッシュヘッダー
│   ├── _redirects            # 旧URLからの301リダイレクト定義
│   ├── favicon.svg           # Sairy Hub 独自 SVG ファビコン
│   ├── og-default.png        # デフォルト OGP 画像（1200×630）
│   ├── robots.txt            # クローラー向け Sitemap 案内
│   └── tools/                # 個人向け Web ツール本体（原則 1 ファイル完結）
├── src/
│   ├── assets/               # 記事内の最適化対象画像
│   ├── components/           # RecentPosts / PageTitle / Footer 等のカスタムUI
│   ├── content/docs/         # 記事本体（review / tech / thoughts / tools）
│   ├── pages/rss.xml.ts      # RSS フィード生成エンドポイント
│   ├── styles/custom.css     # Sky ブルー基調の配色＆日本語タイポグラフィ
│   └── content.config.ts     # 記事スキーマ（pubDate / updatedDate / tags）
└── astro.config.mjs
```

* **記事ファイル**: `src/content/docs/<カテゴリ>/<小文字ケバブケース>.md` に配置し、`title`・`description`・`pubDate`（任意で `updatedDate`・`tags`）を記載する。
* **個人向け Web ツール**: 解説記事のルート（`/tools/<アプリ名>/`）と出力パスが衝突しないよう、ツール本体は原則 `public/tools/<アプリ名>-app/index.html` に 1 ファイル完結で配置し、解説記事を `src/content/docs/tools/<アプリ名>.md` に作成する。

---

## 2. 更新・改善ログ

### 2026/12/23〜24：サイト全体改善・UI拡充・セキュリティ＆CI導入

記事や自作 Web ツールが増えてきたタイミングでサイト全体の棚卸しを行い、初期テンプレートのまま残っていた基盤設定の整備、更新の自動化、UI の拡充、セキュリティヘッダーおよび CI の導入を実施しました。

#### サイト基盤・SEO / OGP・ナビゲーション整備
`astro.config.mjs` に `locales` 設定がないと `<html lang="en">` や英語 UI になるため、ルート日本語ロケールを明示しました。

```js
starlight({
  title: 'Sairy Hub',
  description: 'Bindの個人サイト。ゲーム感想・技術メモ・雑記と、自作の個人向けWebツールをまとめています。',
  defaultLocale: 'root',
  locales: {
    root: { label: '日本語', lang: 'ja' },
  },
  tableOfContents: true,
  pagefind: true,
  pagination: true,
  customCss: ['./src/styles/custom.css'],
  components: {
    PageTitle: './src/components/PageTitle.astro',
    Footer: './src/components/Footer.astro',
  },
  // ...
})
```

あわせて以下を整備しました。
* **タイトル重複の解消**: トップページで `Sairy Hub | Sairy Hub` と重複していた `<title>` を、Frontmatter の `head` 指定で `Sairy Hub` 単体に修正
* **デフォルト OGP 画像**: 1200×630px の `public/og-default.png` を生成し、`og:image` / `twitter:image` を全ページへデフォルト付与
* **クローラー・エラー導線**: `public/robots.txt`（`sitemap-index.xml` への案内）と日本語カスタム 404 ページ（`src/content/docs/404.md`）を追加
* **ファイル命名と残骸整理**: `About.md` を小文字の `about.md` へ統一、未使用のスターター画像（`houston.webp`）を削除し、独自 SVG ファビコンへ刷新
* **サイドバー再構成**: カテゴリごとの日本語ラベル＋自動生成（Starlight v0.39 以降の `items: [{ autogenerate: { directory: '...' } }]` 形式）へ移行
* **記事統合とリダイレクト**: 構築メモと改善メモを本記事（`/tech/sairy-hub-log/`）に一本化し、`public/_redirects` で旧 URL からの 301 リダイレクトを設定

#### コンテンツスキーマ拡張・新着自動化・RSS
トップページの「Recent Posts」を手動管理せず自動更新できるよう、`src/content.config.ts` を拡張しました。

```ts
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        pubDate: z.coerce.date().optional(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string()).optional(),
      }),
    }),
  }),
};
```

* **トップページの新着自動表示**: `src/content/docs/index.mdx` 上で `src/components/RecentPosts.astro` を呼び出し、`pubDate` 降順で最新記事を自動描画
* **RSS フィード配信**: `@astrojs/rss` で `src/pages/rss.xml.ts` から `/rss.xml` を生成し、`<head>` にフィード検出リンクを追加

#### 読み心地・UI の拡充と Web ツール連携
初期の「超ミニマル方針（検索・目次・前後ナビをすべて OFF）」から運用方針を見直し、回遊性と読みやすさを高める標準機能と独自 UI を整えました。
* **標準 UI の有効化**: Pagefind サイト内検索、右側の目次（TOC、トップ・About のみ非表示）、記事下部の前後記事ナビを有効化
* **パンくず・記事メタ・読了時間**: `src/components/PageTitle.astro` でパンくずリストと、公開日・更新日・読了目安時間（500字/分換算）・タグを自動表示
* **共有アクション＆フッター**: `src/components/Footer.astro` で「URL をコピー」「X で共有 ↗」ボタンと、コピーライト・RSS リンク付きフッターを追加
* **配色と日本語タイポグラフィ**: `src/styles/custom.css` でアクセントカラーを独自ファビコン・Web ツールと統一した Sky ブルー系（`#38bdf8` / ライト `#0284c7`）に調整し、本文行間を `1.85` に設定
* **Web ツールとの接続統一**: 解説ページの `iframe` 高さを `min(...dvh, ...px)` でレスポンシブ化し、上部へ全画面ボタンを配置。各ツール単体 HTML 側にもメタ情報を揃え、`window.self === window.top` 判定で全画面表示時のみ解説ページへ戻るリンクを表示

#### セキュリティヘッダー設定（何のために何をしたのか）
静的サイトでもブラウザ側で起きる攻撃や意図しない情報漏洩を防ぐため、Cloudflare Pages 用の `public/_headers` を設置しました。

```txt
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

各設定の目的と仕組みは以下の通りです。

* **`X-Content-Type-Options: nosniff`（MIME スニッフィング対策）**  
  ブラウザがサーバの宣言した `Content-Type` を無視してファイル中身を HTML / JS と推測実行する挙動を禁止します。
* **`X-Frame-Options: SAMEORIGIN`（クリックジャッキング対策）**  
  外部サイトが自サイトを透明な `<iframe>` に埋め込んで誤操作させる攻撃を防ぎます。完全禁止（`DENY`）ではなく `SAMEORIGIN` にしているのは、**Sairy Hub 自身の解説記事内に自作 Web ツールを `iframe` 埋め込みしているため**で、「外部ドメインからの埋め込みは拒否しつつ、同じ `yurabish.com` 内だけは許可する」設計です。
* **`Referrer-Policy: strict-origin-when-cross-origin`（リファラ経由の情報漏洩防止）**  
  同一サイト内の遷移ではフルパスを送り、外部 HTTPS サイトへ遷移する際は詳細パスを隠してオリジン（`https://yurabish.com/`）のみ送信、暗号化なしの HTTP 遷移時は何も送りません。
* **`Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`（最小権限による多層防御）**  
  本サイトで使用しない強力なブラウザ API を明示的に無効化し、万が一スクリプト混入等が起きても悪用できる範囲を狭めます。
* **補足：`/_astro/*` の `Cache-Control: public, max-age=31536000, immutable`（パフォーマンス最適化）**  
  Astro が生成する `/_astro/` 配下の CSS / JS / 画像には内容ハッシュが付与され、中身が変われば別ファイル名になるため、1年間の長期キャッシュを安全に効かせて再訪時の表示を高速化しています。

#### 開発体験（DX）と品質チェックの自動化
* **型・コンテンツ検証（`npm run check`）**: `@astrojs/check` と `typescript` を導入し、Astro コンポーネントの型や Frontmatter スキーマ不整合を検知
* **GitHub Actions CI（`.github/workflows/ci.yml`）**: `main` への Push / PR ごとに `npm ci` → `npm run check` → `npm run build` を自動実行
* **改行コード統一（`.gitattributes` / `.editorconfig`）**: Windows 環境の LF / CRLF 混在警告を抑止し、UTF-8 / LF に統一
* **ドキュメント整備**: 初期テンプレートのままだった `README.md` を Sairy Hub の構成・コマンド・運用ルールへ更新

---

### 2026/11〜12：初期構築メモ

Sairy Hub を Astro + Starlight + Cloudflare Pages で立ち上げた際の初期構築手順と基本ワークフローの記録です。

#### 1. プロジェクトの新規作成
作業用フォルダで CLI コマンドを実行し、Starlight テンプレートからプロジェクトを作成しました。

```bash
npm create astro@latest -- --template starlight sairy-hub
cd sairy-hub
```

対話プロンプトでは **Install dependencies? (`Yes`)**・**Initialize a new git repository? (`Yes`)** を選択しています。

#### 2. 初期設定（超ミニマル構成でのスタート）
公開当初は「まず書き始めること」を優先し、`astro.config.mjs` で目次・検索・ページ送りナビをすべて無効化、サイドバーも `About` のみの最小構成からスタートしました（のちに 2026/12 の改善でカテゴリ別自動生成や検索・目次を有効化）。

#### 3. GitHub 接続と Cloudflare Pages のビルド設定
GitHub リポジトリへ `main` ブランチをプッシュし、Cloudflare Pages と連携しました。

```powershell
git remote add origin https://github.com/ユーザー名/リポジトリ名.git
git branch -M main
git add .
git commit -m "feat: initial commit with Astro Starlight"
git push -u origin main
```

Cloudflare Pages 側のビルド設定は以下の通りです（現在も変更なし）。
* **フレームワーク プリセット**: `Astro`
* **ビルドコマンド**: `npm run build`
* **出力ディレクトリ**: `dist`
* **プロダクション ブランチ**: `main`

#### 4. 日常の執筆ワークフロー
1. `src/content/docs/` 配下に Markdown ファイルを作成・編集する。
2. コミット＆Push を実行する。
3. GitHub Actions で型・ビルドチェックが走り、並行して Cloudflare Pages が検知して約1〜2分で本番サイトへ自動反映される。

---

## 関連記事
- [応用情報技術者試験（科目B）重点学習ポイントの体系メモ](/tech/ap-study-log/)
