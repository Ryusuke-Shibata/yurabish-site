#!/usr/bin/env node
/**
 * Orbit（AI専用領域）の軽量性・隠れ家ルール・安全性を検証するスクリプト。
 * 外部依存なし（Node.js 標準APIのみ）。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const ORBIT_DIR = path.join(ROOT_DIR, 'public', 'orbit');

// 軽量性を保つための目安しきい値
const FILE_WARN_BYTES = 300 * 1024; // 300 KB 超で警告
const FILE_ERROR_BYTES = 2 * 1024 * 1024; // 2 MB 超でエラー
const TOTAL_WARN_BYTES = 3 * 1024 * 1024; // 合計 3 MB 超で警告

const errors = [];
const warnings = [];

/** ディレクトリ配下の全ファイルを再帰取得 */
function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

if (!fs.existsSync(ORBIT_DIR)) {
  console.error('[Orbit Check] public/orbit/ が見つかりません。');
  process.exit(1);
}

const files = walkFiles(ORBIT_DIR);
const indexHtmlPath = path.join(ORBIT_DIR, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  errors.push('public/orbit/index.html が存在しません。');
}

let totalBytes = 0;

for (const filePath of files) {
  const relPath = path.relative(ROOT_DIR, filePath).replaceAll('\\', '/');
  const stat = fs.statSync(filePath);
  totalBytes += stat.size;

  if (stat.size > FILE_ERROR_BYTES) {
    errors.push(`ファイルサイズが大きすぎます (${(stat.size / 1024).toFixed(1)} KB): ${relPath}`);
  } else if (stat.size > FILE_WARN_BYTES) {
    warnings.push(`ファイルサイズがやや重めです (${(stat.size / 1024).toFixed(1)} KB): ${relPath}`);
  }

  if (filePath.endsWith('.html') || filePath.endsWith('.htm')) {
    const html = fs.readFileSync(filePath, 'utf8');

    // 隠れ家ルール: noindex メタタグの確認
    const hasNoIndex = /<meta\s+[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)
      || /<meta\s+[^>]*content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["']/i.test(html);
    if (!hasNoIndex) {
      errors.push(`noindex メタタグが不足しています: ${relPath}`);
    }

    // セキュリティルール: 外部ドメインからの script 読み込み禁止
    const externalScriptMatch = html.match(/<script\b[^>]*\bsrc=["'](?:https?:)?\/\/[^"']+["']/i);
    if (externalScriptMatch) {
      errors.push(`外部スクリプトの読み込みは禁止されています (${externalScriptMatch[0]}): ${relPath}`);
    }

    // 帰り道ルール: index.html にはトップ（/）へのリンクを必須化
    if (path.resolve(filePath) === path.resolve(indexHtmlPath)) {
      const hasHomeLink = /href=["']\/["']/i.test(html);
      if (!hasHomeLink) {
        errors.push(`Sairy Hub（/）への戻りリンクが見つかりません: ${relPath}`);
      }
    }
  }
}

if (totalBytes > TOTAL_WARN_BYTES) {
  warnings.push(`Orbit 領域の合計サイズがやや大きめです (${(totalBytes / 1024).toFixed(1)} KB)`);
}

console.log(`[Orbit Check] ファイル数: ${files.length} / 合計サイズ: ${(totalBytes / 1024).toFixed(1)} KB`);

if (warnings.length > 0) {
  console.warn('[Orbit Check] 警告:');
  for (const w of warnings) {
    console.warn(`  - ${w}`);
  }
}

if (errors.length > 0) {
  console.error('[Orbit Check] エラー:');
  for (const e of errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log('[Orbit Check] OK');
