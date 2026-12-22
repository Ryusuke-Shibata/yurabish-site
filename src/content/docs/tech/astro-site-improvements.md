---
title: Astro + Starlight サイトの全体改善メモ（SEO・自動化・セキュリティ・CI）
description: Sairy Hub の初期構築後に実施した Phase 1・Phase 2 の改善記録。日本語ロケール・OGP・RSS・新着記事自動化・Webツール連携・Cloudflare Pages のセキュリティヘッダー（意図と仕組み）・GitHub Actions CI までまとめました。
pubDate: 2026-12-23
tags: [Astro, Starlight, Cloudflare Pages, セキュリティ, CI]
tableOfContents: true
---

[AstroによるWebサイトの構築メモ](/tech/astro-setup-memo/) で立ち上げた Sairy Hub をしばらく運用し、記事や自作 Web ツールが増えてきたタイミングでサイト全体の棚卸しと改善を行いました。

本記事では、**「初期設定のまま残っていた基盤の穴埋め（Phase 1）」**と**「自動化・セキュリティ・運用基盤の強化（Phase 2）」**で実施した内容を整理します。

---

## 1. サイト基盤・SEO / OGP・導線の整備（Phase 1）

初期テンプレートからスタートしたままだと、見た目は動いていてもメタデータや検索・SNS共有まわりに意外と見落としが残ります。

### 日本語ロケールとメタ情報
`astro.config.mjs` に `locales` 設定がないと、Starlight はデフォルトで `<html lang="en">`・`og:locale="en"`、さらにテーマ切替などの UI も英語表記で出力されます。

```js
starlight({
  title: 'Sairy Hub',
  description: 'Bindの個人サイト。ゲーム感想・技術メモ・雑記と、自作の個人向けWebツールをまとめています。',
  defaultLocale: 'root',
  locales: {
    root: { label: '日本語', lang: 'ja' },
  },
  // ...
})
```

あわせて以下を整備しました。
* **タイトル重複の解消**: トップページで `Sairy Hub | Sairy Hub` と重複していた `<title>` を、Frontmatter の `head` 指定で `Sairy Hub` 単体に修正
* **デフォルト OGP 画像**: 1200×630px の `public/og-default.png` を生成し、`og:image` / `twitter:image` を全ページへデフォルト付与
* **クローラー・エラー導線**: `public/robots.txt`（`sitemap-index.xml` への案内）と日本語カスタム 404 ページ（`src/content/docs/404.md`）を追加
* **ファイル命名と残骸整理**: `About.md` を小文字の `about.md` へ統一し、未使用のスターター画像（`houston.webp`）を削除、独自 SVG ファビコンへ刷新

### サイドバーと URL ルールの整理
サイドバーはディレクトリ名そのままの英語表示から、日本語ラベル＋カテゴリごとの `autogenerate` へ変更しました（Starlight v0.39 以降は `items: [{ autogenerate: { directory: '...' } }]` 形式が必要です）。

また、自作 Web ツールを `public/tools/<アプリ名>/index.html` に置きつつ解説記事を `src/content/docs/tools/<アプリ名>.md` に作ると、Astro のビルド出力がどちらも `dist/tools/<アプリ名>/index.html` になり **URL が衝突する** ため、本体フォルダ末尾に `-app` を付ける規約（`public/tools/<アプリ名>-app/index.html`）へ統一しました。

---

## 2. コンテンツスキーマ拡張・新着自動化・RSS（Phase 2）

記事が増えるたびにトップページの「Recent Posts」を手書き更新するのは手間なので、スキーマを拡張して自動化しました。

### `src/content.config.ts` の拡張
Starlight 標準の `docsSchema()` に、任意の `pubDate`（公開日）・`updatedDate`（更新日）・`tags` を追加しています。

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

### 自動化で実現したこと
* **トップページの新着自動表示**: `src/components/RecentPosts.astro` で `getCollection('docs')` から `pubDate` の新しい順に自動抽出し、Starlight の `<CardGrid>` / `<LinkCard>` で描画
* **記事タイトル下のメタ表示**: Starlight の `PageTitle` コンポーネントを薄くラップし、`pubDate` / `updatedDate` / `tags` を自動表示
* **RSS フィード配信**: `@astrojs/rss` を導入して `src/pages/rss.xml.ts` から `/rss.xml` を生成し、`<head>` に `<link rel="alternate" type="application/rss+xml" ...>` を追加
* **長文記事のみ目次（TOC）ON**: サイト全体では `tableOfContents: false` のミニマル設計を保ちつつ、長い技術メモだけ Frontmatter で `tableOfContents: true` を個別有効化

---

## 3. Web ツールとサイト本体の一体化・デザイン調整

個人向け Web ツール（3本）と Starlight 記事ページを行き来しやすくするため、以下を統一しました。

* **全画面表示時のみ「← Hub」戻るリンクを表示**: 各ツール内の JS で `window.self === window.top`（`iframe` 埋め込みではなく単体で開かれた時）を判定し、解説ページへ戻るリンクを表示
* **レスポンシブ `iframe` と上部ボタン**: ツール解説ページの `iframe` 高さを固定値から `min(82dvh, ...)` などのビューポート基準へ変更し、スマホでも見つけやすいよう「全画面で開く」ボタンを `iframe` の上にも配置
* **ツール単体 HTML のメタ統一**: 全画面 URL を直接共有しても情報が出るよう、`description` / `favicon` / `theme-color` / OGP を補完。またピンボールアプリの `viewport` から `maximum-scale=1.0, user-scalable=no` を外してアクセシビリティを改善（誤ズーム防止は `touch-action: none` で担保）
* **カスタム CSS による配色統一**: `src/styles/custom.css` で Starlight のアクセントカラーを独自ファビコン・自作ツールと同じ Sky ブルー系（`#38bdf8` / ライトテーマ `#0284c7`）へ揃え、日本語本文の行間（`line-height: 1.85`）も調整

---

## 4. セキュリティヘッダー設定（何のために何をしたのか）

静的サイトであっても、ブラウザ側で起きる攻撃（クリックジャッキングや MIME 誤認など）や意図しない情報漏洩を防ぐため、Cloudflare Pages の `public/_headers` を設置しました。

Cloudflare Pages では `public/_headers` に記述した HTTP レスポンスヘッダーが配信時にそのまま付与されます。

```txt
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

各ヘッダーの**「何を防ぐための設定か（目的）」**は以下の通りです。

### `X-Content-Type-Options: nosniff`
* **防ぐ脅威**: MIME スニッフィング攻撃
* **仕組みと理由**: ブラウザは本来、サーバが返した `Content-Type`（例：`text/plain`）と中身が違うように見えると、気を利かせて「これは HTML / JavaScript だろう」と推測実行してしまうことがあります（MIME スニッフィング）。`nosniff` を指定すると推測を禁止し、サーバが宣言した形式通りにしか扱わせないようにできます。

### `X-Frame-Options: SAMEORIGIN`
* **防ぐ脅威**: クリックジャッキング攻撃
* **仕組みと理由**: 悪意のある外部サイトが、自サイトを透明な `<iframe>` で重ねて表示し、ユーザーに気づかせずボタンをクリックさせる攻撃（クリックジャッキング）を防ぎます。
* **なぜ `DENY` ではなく `SAMEORIGIN` にしたのか**: `DENY` にすると一切の `iframe` 埋め込みが禁止されてしまい、**Sairy Hub 自身の解説記事内に自作 Web ツール（`/tools/.../index.html`）を `iframe` 表示している仕組みまで動かなくなる**ためです。`SAMEORIGIN` なら「外部ドメインからの埋め込みは拒否しつつ、同じ `yurabish.com` 内からの埋め込みは許可」できます。

### `Referrer-Policy: strict-origin-when-cross-origin`
* **防ぐ脅威**: リファラ経由の URL・閲覧経路情報の過剰送信（プライバシー保護）
* **仕組みと理由**: 外部リンクをクリックした際、遷移先サイトに `Referer` ヘッダーが送られます。この設定にすると、
  * 同一サイト内の遷移：フルパスを送る
  * 外部の HTTPS サイトへの遷移：オリジン（`https://yurabish.com/`）だけ送り、どの記事ページにいたかの詳細パスは隠す
  * HTTPS → HTTP（暗号化なし）への遷移：何も送らない
  というバランスの良い挙動になります。

### `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
* **防ぐ脅威**: 意図しないブラウザ強力 API の悪用（被害範囲の最小化）
* **仕組みと理由**: カメラ・マイク・位置情報・決済・USB といった強力なブラウザ機能について、このサイト（および埋め込み先）では一切使わないことを明示的に宣言して無効化します。万が一スクリプト混入等が起きた場合でも、攻撃者ができることを狭める「最小権限の原則」に基づく多層防御です。

### 補足：`/_astro/*` の `Cache-Control`
* セキュリティではなく**パフォーマンス最適化**の設定です。Astro がビルド時に生成する `/_astro/` 配下の CSS / JS / 画像ファイルには内容ハッシュ（例：`common.BZoYT9LC.css`）が付くため、中身が変われば必ず別ファイル名になります。そのため `max-age=31536000, immutable`（1年間キャッシュ・再検証不要）を安全に指定でき、2回目以降の表示が高速になります。

---

## 5. 開発体験（DX）と品質チェックの自動化

個人開発でも「うっかり壊したままプッシュする」のを防ぐ仕組みを入れました。

* **型・コンテンツ検証（`npm run check`）**: `@astrojs/check` と `typescript` を導入し、Astro コンポーネントの型や Markdown Frontmatter のスキーマ違反をビルド前に検知
* **GitHub Actions CI（`.github/workflows/ci.yml`）**: `main` への Push / PR ごとに `npm ci` → `npm run check` → `npm run build` を自動実行
* **改行コード統一（`.gitattributes` / `.editorconfig`）**: Windows 環境で頻発していた `LF will be replaced by CRLF` 警告を抑止し、LF / UTF-8 に統一
* **ドキュメント整備**: 初期テンプレートのままだった `README.md` を Sairy Hub の構成・コマンド・運用ルールへ更新

---

## 6. おわりに

初期構築の段階では「まず公開して書き始めること」を最優先にしていましたが、運用しながら不足分を洗い出して手を入れることで、SEO・更新の自動化・ツールとの一体感・セキュリティまで一通り整いました。

特に HTTP セキュリティヘッダーは、静的サイトでも `public/_headers` 数行で実装でき、ブラウザセキュリティの基礎知識の整理にもなるので一度向き合っておく価値が大きいと感じました。

---

## 関連記事
- [AstroによるWebサイトの構築メモ](/tech/astro-setup-memo/)
- [応用情報技術者試験（科目B）重点学習ポイントの体系メモ](/tech/ap-study-log/)
