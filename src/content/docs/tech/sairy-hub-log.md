---
title: "Sairy Hub 構成・運用ログ"
description: "Astro + Starlight と Cloudflare Pages で運用している Sairy Hub の現在の構成と更新履歴をまとめたログ。"
pubDate: 2026-11-01
updatedDate: 2026-12-24
tags: [Astro, Starlight, Cloudflare Pages, セキュリティ, CI]
---

Astro + Starlight と Cloudflare Pages で運用している個人サイト **Sairy Hub**（`yurabish.com`）の現在地と更新履歴をまとめた運用ログ。  
構成の細部やセットアップ手順はリポジトリ側に任せ、ここには全体像と変更の節目だけを記録していく。

---

## 現在の構成

* **基盤**: Astro + Starlight / Cloudflare Pages（GitHub `main` ブランチ連携の自動デプロイ・独自ドメイン `yurabish.com`）
* **品質・配信**: GitHub Actions CI、RSS（`/rss.xml`）、Sitemap、Pagefind サイト内検索、デフォルト OGP、日本語カスタム 404
* **コンテンツ**: `review` / `tech` / `thoughts` / `tools` の4カテゴリ構成（自作 Web ツール本体は解説記事ルートとのパス衝突を避けるため分離配置）

---

## 更新ログ

### 2026/12/23〜24：基盤・UI・セキュリティ・CIの一括改善

初期の超ミニマル運用（検索・目次・前後ナビすべて非表示）を見直し、サイト全体の使い勝手と土台をまとめて刷新した。  
日本語ロケール・OGP・`robots.txt`・独自ファビコンといった基本設定の抜けを埋めつつ、Pagefind 検索・右側目次・前後記事ナビ・パンくず・読了目安時間・共有 UI・RSS・Sky ブルー基調の配色調整まで一通り導入している。

あわせて、トップページの新着記事表示と記事タイトル下のメタ表示（公開日・更新日・タグ）を Frontmatter ベースで自動化した。  
手作業でのリスト管理を減らし、記事を追加して Push するだけで回る状態に寄せている。

運用・セキュリティ面では、Cloudflare Pages 用のレスポンスヘッダー（`public/_headers`）と GitHub Actions CI（型チェック・ビルド検証）を整備した。  
`X-Frame-Options: SAMEORIGIN` によって外部サイトからの埋め込みを防ぎつつ自サイト内の Web ツール `iframe` 埋め込みだけを許可し、ハッシュ付きの `/_astro/*` 資産には長期キャッシュを設定している。

また、初期構築メモと改善メモの旧記事2本を本記事へ統合し、`public/_redirects` で旧 URL からの 301 リダイレクトを設定した。

### 2026/11〜12：初期構築

Astro + Starlight と Cloudflare Pages を組み合わせ、最小構成の個人サイトとして立ち上げた。  
まずは公開して書き始めることを優先し、検索・目次・ページ送りを無効化した超ミニマル設定と、`main` ブランチへの Push で自動反映されるシンプルな運用フローでスタートしている。
