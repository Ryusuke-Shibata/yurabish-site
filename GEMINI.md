# sairy-hub 開発ルール

このワークスペース（`sairy-hub` / Astro + Starlight）で作業する際は、以下のルールを必ず守ること。

- 個人向けWebツールを追加する場合は、原則 `public/tools/<アプリ名>-app/index.html` に HTML/CSS/JS を 1 ファイル完結で作成する（解説記事のルート `/tools/<アプリ名>/` との出力パス衝突を防ぐため、本体フォルダ末尾に `-app` を付与する）。
- 解説記事を追加する場合は、`src/content/docs/tools/<アプリ名>.md` に Frontmatter（`title`・`description`）付きで作成する。
- 新規記事・ファイル名は原則小文字のケバブケース（例：`about.md`、`ap-study-log.md`）で統一する。
- 指示された対象ファイル・対象フォルダ以外の既存記事や設定ファイルは勝手に変更しない。
- 秘密鍵・トークン・ローカル環境固有の機密情報はコードに直書きしない。

## AI専用領域（Orbit）の運用

- ユーザーから AI 領域（`Orbit`）の更新をトリガーされた場合は、作業開始前に必ず `.ai-orbit/RULES.md` と `.ai-orbit/MEMORY.md` を読み込み、そのルールと手順（編集可能範囲の遵守・軽量性・`noindex`・`npm run check:orbit` 検証・レビュー前の勝手な push 禁止・別コミット分離）に従うこと。
