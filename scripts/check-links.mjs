import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');

/**
 * dist/ 配下の全 HTML を走査し、内部リンク切れ（href / src）がないか検証する。
 */
function collectHtmlFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(fullPath, results);
    } else if (entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

function resolveDistTarget(rawPath) {
  let decoded = rawPath;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    // 不正なパーセントエンコードはそのまま比較し、存在しなければ壊れたリンクとして検知
  }

  const normalized = decoded.replace(/^\/+/, '');
  if (!normalized) {
    return fs.existsSync(path.join(DIST_DIR, 'index.html'));
  }

  const candidates = [
    path.join(DIST_DIR, normalized),
    path.join(DIST_DIR, normalized, 'index.html'),
  ];

  // エンコード済みファイル名として出力されているケースも念のため確認
  const rawNormalized = rawPath.replace(/^\/+/, '');
  if (rawNormalized !== normalized) {
    candidates.push(
      path.join(DIST_DIR, rawNormalized),
      path.join(DIST_DIR, rawNormalized, 'index.html')
    );
  }

  return candidates.some((candidate) => fs.existsSync(candidate));
}

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist/ ディレクトリが見つかりません。先に npm run build を実行してください。');
  process.exit(1);
}

const htmlFiles = collectHtmlFiles(DIST_DIR);
const brokenLinks = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  // href="/..." または src="/..."（プロトコル相対 "//..." は除外）を抽出
  const attrPattern = /\b(?:href|src)="(\/(?!\/)[^"#?]*)/g;
  for (const match of html.matchAll(attrPattern)) {
    const target = match[1];
    if (!resolveDistTarget(target)) {
      brokenLinks.push({
        file: path.relative(DIST_DIR, file).replace(/\\/g, '/'),
        target,
      });
    }
  }
}

console.log(`Checked ${htmlFiles.length} HTML files in dist/.`);

if (brokenLinks.length > 0) {
  console.error(`Found ${brokenLinks.length} broken internal link(s):`);
  for (const item of brokenLinks) {
    console.error(`  - ${item.file} -> ${item.target}`);
  }
  process.exit(1);
}

console.log('No broken internal links found.');
