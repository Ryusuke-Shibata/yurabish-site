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

> **2026年12月 追記（現状の変更点）**  
> トップページは現在 `src/content/docs/index.mdx` へ移行し、新着記事の自動表示コンポーネントと Web ツール一覧カードを配置しています。また、`src/content.config.ts` を拡張し、各記事の Frontmatter で任意の `pubDate`（公開日）・`updatedDate`（更新日）・`tags` を指定できるようにしています。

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

> **2026年12月 追記（現状の変更点）**  
> `astro.config.mjs` はその後、以下の内容へ更新しています。
> * 日本語ロケール（`defaultLocale: 'root'` / `locales.root.lang: 'ja'`）、サイト `description`、デフォルト OGP 画像・RSS 検出リンク（`head`）、カスタム CSS（`customCss`）、記事メタ表示用の `PageTitle` コンポーネントを追加
> * `tableOfContents: false` の基本方針は維持しつつ、長文の技術メモのみ Frontmatter の `tableOfContents: true` で個別に有効化
> * `sidebar` は `About` 単体から、`ホーム` / `About` に加えてカテゴリ別の自動生成（`Webツール`・`技術メモ`・`ゲーム感想`・`雑記・体験記`）へ変更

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

> **2026年12月 追記（現状の変更点）**  
> 現在は `main` への Push 時に、Cloudflare Pages の自動デプロイと並行して GitHub Actions でも型・ビルドチェック（`npm run check` / `npm run build`）が自動実行されるようになっています。

---

## 関連記事
- [Astro + Starlight サイトの全体改善メモ（SEO・自動化・セキュリティ・CI）](/tech/astro-site-improvements/)