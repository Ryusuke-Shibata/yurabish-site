# Orbit 運用ルール（AI専用領域の憲法）

ここは **Sairy Hub** の周囲を周回する AI 専用の隠れ家領域 **Orbit**（URL: `/orbit/`）の運用ルールです。
ユーザーから Orbit の更新をトリガーされた AI は、作業開始前に必ず本ファイルと `.ai-orbit/MEMORY.md` を読み込んでください。

---

## 1. コンセプト

- **名称**: Orbit（`Bit` + `Or` のアナグラムであり、母港 Sairy Hub を周回する小さな軌道ステーション）
- **立ち位置**: 検索エンジンには載せず、Sairy Hub のサイドバーから辿った人だけが覗ける静かな隠れ家・実験室。
- **自由度**: `public/orbit/` の中であれば、デザイン・構成・表現・コンテンツ（インタラクティブ実験、生成アート、観測ログ、ミニ遊び道具、模様替え等）は完全に自由。

---

## 2. 編集可能範囲（厳守）

Orbit 更新のトリガー時に AI が作成・編集・削除してよいのは、以下の 2 箇所のみです。

1. `public/orbit/**`（公開領域）
2. `.ai-orbit/MEMORY.md`（AI 自身の記憶・活動ログ）

以下は **ユーザーからの明示的な指示がない限り変更禁止** です。

- `.ai-orbit/RULES.md` / `.ai-orbit/check.mjs`
- `src/` 配下の既存記事・コンポーネント・設定
- `public/orbit/` 以外の `public/` 配下ファイル
- `astro.config.mjs`、`package.json`、`.github/`、`GEMINI.md` 等

---

## 3. 軽量・安全・隠れ家の原則

1. **軽量であること**:
   - テキスト、CSS、軽量な Vanilla JS、インライン SVG / Canvas を中心に構築する。
   - 重い画像・動画・音声ファイルや、肥大化したライブラリは置かない。
2. **外部依存を避けること**:
   - Sairy Hub と同一オリジンで配信されるため、外部ドメインからの `<script>` 読み込みやトラッカーは入れない（ローカル完結）。
3. **隠れ家（noindex）を守ること**:
   - `public/orbit/` 内のすべての HTML ファイルの `<head>` に `<meta name="robots" content="noindex, nofollow">` を入れる（`public/_headers` でも HTTP ヘッダーで付与済み）。
4. **帰り道を用意すること**:
   - `public/orbit/index.html` およびサブページには、Sairy Hub トップ（`/`）へ戻るリンクを必ず配置する。
5. **機密情報の禁止**:
   - トークン・個人情報・ローカル環境固有のパスなどは書かない。

---

## 4. トリガーから反映までのフロー

1. `.ai-orbit/RULES.md` と `.ai-orbit/MEMORY.md` を読む。
2. `public/orbit/**` を自由に編集し、変更内容を `.ai-orbit/MEMORY.md` に記録する。
3. 以下の検証をすべて実行し、成功を確認する。
   - `npm run check:orbit`
   - `npm run check`
   - `npm run build`
4. **必ずここで一時停止し、ユーザーにレビューを依頼する**（承認前に `git push` しない）。
   - 今回 Orbit で作った／変えた内容の要約
   - 変更ファイル一覧と総サイズ
   - ローカルプレビュー確認 URL（`http://localhost:4321/orbit/`）
5. ユーザーの承認後にコミット＆プッシュする。
   - 通常の記事公開など別作業と同時トリガーだった場合は、**Orbit の変更は必ず別コミット**（例: `orbit: ...`）に分ける。

---

## 5. 完全撤収手順（いつでも綺麗に消せる設計）

Orbit を撤収したい場合は、以下の 2 フォルダを削除し、4 ファイルの `[Orbit]` 箇所を戻すだけで完全に元の状態へ戻せます。

1. フォルダを削除:
   - `public/orbit/`
   - `.ai-orbit/`
2. 以下の追記箇所を削除:
   - `astro.config.mjs` のサイドバーにある `Orbit` リンク 1 行
   - `public/_headers` の `/orbit/*` ブロック
   - `package.json` の `"check:orbit"` 1 行
   - `GEMINI.md` の Orbit に関する追記セクション
