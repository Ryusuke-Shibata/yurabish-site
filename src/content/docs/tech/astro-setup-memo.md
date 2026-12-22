---
title: AstroによるWebサイトの構築メモ
description: AstroとCloudflare Pagesを使い、VS Code1本で執筆から自動デプロイまで完結する超軽量なWebサイト環境を構築した手順。
pubDate: 2026-11-03
updatedDate: 2026-12-23
tags: [Astro, Starlight, Cloudflare Pages]
tableOfContents: true
---

Astroを採用し、Webサイトを構築・公開するまでの手順メモ。

## 1. サイト構成と運用方針

* **SSG (Static Site Generator)**: Astro + Starlightテーマ
* **エディタ & バージョン管理**: VS Code (ターミナル / Source Control)
* **ホスティング**: Cloudflare Pages(完全無料)
* **リポジトリ**: GitHub(`main`ブランチ)
* **独自ドメイン**: `yurabish.com`

---

## 2. プロジェクトの新規作成

作業用フォルダにてCLI コマンドを実行し、Starlight テンプレートでプロジェクトを立ち上げる。

```bash
npm create astro@latest -- --template starlight sairy-hub
cd sairy-hub
```

### 対話プロンプト設定
* **Install dependencies?**: `Yes`
* **Initialize a new git repository?**: `Yes`

---

## 3. コンテンツの配置とフロントマター

`src/content/docs/` ディレクトリ内に Markdown (`.md`) ファイルを配置する。

`src/content/docs/index.md` の記述例:

```markdown
---
title: Sairy Hub
description: 思考のログと、インプットの記録を静かに残す場所。
---

ちょっとずつコンテンツを足していきます。

---

## About
サイトや運営者についての詳細は [About](/about) へ。
```

---

## 4. 設定ファイルの超ミニマル化

`astro.config.mjs` を編集し、検索バーや右側の目次（Table of Contents）、ページ送りナビなどの標準UIパーツを無効化してテキスト主体の構成にする。

```javascript
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://yurabish.com',
  integrations: [
    starlight({
      title: 'Sairy Hub',
      // 超ミニマル化設定
      tableOfContents: false, // 右側の目次（TOC）を非表示
      pagefind: false,        // 検索バーを非表示
      pagination: false,      // 前後のページ送りナビを非表示

      // サイドバー構造の設定
      sidebar: [
        { label: 'About', slug: 'about' },
      ],
    }),
  ],
});
```

---

## 5. GitHub リポジトリへの接続

VS Code ターミナルから GitHub リポジトリにコードを送信する。

```powershell
git remote add origin https://github.com/ユーザー名/リポジトリ名.git
git branch -M main
git add .
git commit -m "feat: initial commit with Astro Starlight"
git push -u origin main
```

---

## 6. Cloudflare Pages のビルド設定

Cloudflare Pages で GitHub リポジトリと連携し、自動ビルド設定を行う。

### ビルド設定
* **フレームワーク プリセット**: `Astro`
* **ビルドコマンド**: `npm run build`
* **出力ディレクトリ**: `dist`
* **プロダクション ブランチ**: `main`

---

## 7. 日常の執筆ワークフロー

1. **記事作成**: VS Code で `src/content/docs/` 配下に Markdown ファイルを作成・編集。
2. **Push**: VS Code のターミナルからコミット＆Push を実行。
   ```powershell
   git commit -am "add new post"
   git push
   ```
3. **自動反映**: Cloudflare Pages が検知し、約1〜2分で本番サイトへビルド・公開される。

---

## 8. 更新履歴・現状構成との差分

上記 1〜7 は **2026年11月の初期構築時点** の記録です。その後の運用を通じて、現在の Sairy Hub では以下の点が変わっています。

### 2026年12月23日：サイト全体改善（Phase 1・Phase 2）
* **日本語ロケール・SEO / OGP 整備**: `astro.config.mjs` に `defaultLocale: 'root'`・`locales.root.lang: 'ja'` を追加し、`lang="ja"` および Starlight UI の日本語化を実施。デフォルト OGP 画像（`public/og-default.png`）、独自 SVG ファビコン、`public/robots.txt`、日本語 404 ページ（`src/content/docs/404.md`）を追加。
* **サイドバー構成の変更**: 初期の `About` 単体構成から、`ホーム` / `About` に加え、`Webツール`・`技術メモ`・`ゲーム感想`・`雑記・体験記` のカテゴリ別自動生成（`autogenerate`）構成へ変更。
* **トップページと記事メタの自動化**: `src/content.config.ts` に `pubDate` / `updatedDate` / `tags` を拡張し、トップページ（`src/content/docs/index.mdx`）の `Recent Posts` を自動表示化。記事タイトル下への日付・タグ表示と、RSS フィード（`/rss.xml`）配信を追加。
* **デザインと目次設定の調整**: `src/styles/custom.css` で Sky ブルー基調の配色と日本語行間を調整。目次はサイト全体では非表示を維持しつつ、長文の技術メモのみ Frontmatter の `tableOfContents: true` で個別有効化。
* **Web ツール運用の整備**: 解説記事のルート（`/tools/<アプリ名>/`）との衝突を避けるため、ツール本体は原則 `public/tools/<アプリ名>-app/index.html` に配置する規約を策定。全画面表示時のみ表示される「サイトへ戻る」導線とレスポンシブ `iframe` に対応。
* **セキュリティ・CI 基盤の追加**: Cloudflare Pages 用のセキュリティ／キャッシュヘッダー（`public/_headers`）、`@astrojs/check` による型チェック、GitHub Actions CI（`.github/workflows/ci.yml`）、改行コード統一（`.gitattributes` / `.editorconfig`）を導入。

詳しい実装内容とセキュリティヘッダーの解説は、別記事 [Astro + Starlight サイトの全体改善メモ（SEO・自動化・セキュリティ・CI）](/tech/astro-site-improvements/) にまとめています。