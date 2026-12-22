#!/usr/bin/env node
/**
 * @sdonian/liquid-glass-ui 独立组件库静态样式门禁：
 *  1. 零裸 z-index 数字（须走 var(--lg-z-*)）
 *  2. 零 < 12px 字号
 *  3. :disabled 禁止 opacity < 0.8 淡出
 *  4. 关键磨砂浮层必须在 a11y.css 的 prefers-reduced-transparency 与 forced-colors 白名单中
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const stylesDir = path.resolve(here, '../src/styles');
const cssFiles = fs.readdirSync(stylesDir).filter((f) => f.endsWith('.css')).sort();

const violations = [];
let allCss = '';

for (const file of cssFiles) {
  const full = path.join(stylesDir, file);
  const raw = fs.readFileSync(full, 'utf8');
  const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  allCss += '\n' + stripped;
  const lines = stripped.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const zm = line.match(/\bz-index\s*:\s*([^;{}]+)/i);
    if (zm) {
      const val = zm[1].trim().replace(/\s*!important$/i, '');
      if (!/^(auto|inherit|initial|unset|0|-1|var\(--lg-z-[\w-]+\)|calc\([\s\S]*var\(--lg-z-[\w-]+\)[\s\S]*\))$/i.test(val)) {
        violations.push(`[${file}:${idx + 1}] 裸 z-index "${val}"，请改用 var(--lg-z-*)`);
      }
    }
    const fm = line.match(/\bfont-size\s*:\s*([0-9.]+)(px|rem)\b/i);
    if (fm) {
      const n = Number(fm[1]);
      const px = fm[2].toLowerCase() === 'rem' ? n * 16 : n;
      if (px < 11.95) {
        violations.push(`[${file}:${idx + 1}] 字号 ${n}${fm[2]}（${px.toFixed(1)}px）低于 12px 最低刻度`);
      }
    }
  });

  const disabledRe = /([^{}]*:disabled[^{}]*)\{([^}]*)\}/g;
  for (const m of stripped.matchAll(disabledRe)) {
    const op = m[2].match(/\bopacity\s*:\s*([0-9.]+)/i);
    if (op && Number(op[1]) < 0.8) {
      const lineNo = stripped.slice(0, m.index).split('\n').length;
      violations.push(`[${file}:${lineNo}] 禁用态使用 opacity: ${op[1]} 淡出，请改用去色高可读样式`);
    }
  }
}

function extractMediaBlock(css, headerRe) {
  const m = headerRe.exec(css);
  if (!m) return '';
  let depth = 1;
  let i = m.index + m[0].length;
  while (i < css.length && depth > 0) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') depth--;
    i++;
  }
  return css.slice(m.index, i);
}

const rtBlock = extractMediaBlock(allCss, /@media\s*\(prefers-reduced-transparency:\s*reduce\)\s*\{/);
const fcBlock = extractMediaBlock(allCss, /@media\s*\(forced-colors:\s*active\)\s*\{/);
const requiredOverlays = ['.lg-dock', '.lg-lp-panel', '.lg-win', '.lg-snap-bar', '.lg-sa-panel', '.lg-mc-dialog', '.lg-modal'];
for (const sel of requiredOverlays) {
  if (!rtBlock.includes(sel)) violations.push(`[a11y.css] prefers-reduced-transparency 遗漏 ${sel}`);
  if (!fcBlock.includes(sel)) violations.push(`[a11y.css] forced-colors 遗漏 ${sel}`);
}

if (violations.length) {
  console.error(`✗ @sdonian/liquid-glass-ui 样式门禁失败（${violations.length} 处）：`);
  violations.forEach((v) => console.error('  -', v));
  process.exit(1);
}

console.log(`✓ @sdonian/liquid-glass-ui 样式门禁通过（已扫描 ${cssFiles.length} 个分层 CSS 文件）`);
