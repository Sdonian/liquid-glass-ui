#!/usr/bin/env node
/**
 * @sdonian/liquid-glass-ui 独立包与宿主接线门禁：
 *  1. 校验 package.json 必要字段（sideEffects、双入口 exports、styles.css）
 *  2. 校验 src/styles/index.css 具备 @layer 隔离声明
 *  3. 校验宿主 skins/liquid-glass 核心组件均已消费 @sdonian/liquid-glass-ui（防止回退到双轨平行实现）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, '..');
const repoRoot = path.resolve(pkgRoot, '../..');
const hostSkinDir = path.join(repoRoot, 'workbench-web/src/skins/liquid-glass');

const errors = [];

const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'));
if (!Array.isArray(pkg.sideEffects) || !pkg.sideEffects.includes('**/*.css')) {
  errors.push('package.json 缺少 sideEffects: ["**/*.css"]');
}
for (const key of ['.', './desktop', './styles.css']) {
  if (!pkg.exports?.[key]) errors.push(`package.json exports 缺少 "${key}"`);
}

const cssEntry = fs.readFileSync(path.join(pkgRoot, 'src/styles/index.css'), 'utf8');
if (!/@layer\s+lg-tokens\b/.test(cssEntry)) {
  errors.push('src/styles/index.css 缺少 @layer lg-tokens 分层声明');
}

const hostFiles = [
  'Shell.tsx',
  'LiveTicker.tsx',
  'SnapLayoutsBar.tsx',
  'windowManager.ts',
  'Launchpad.tsx',
  'MissionControl.tsx',
  'SnapAssistOverlay.tsx',
  'WindowFrame.tsx',
  'MacTopbar.tsx',
  'MacDock.tsx',
];

for (const file of hostFiles) {
  const full = path.join(hostSkinDir, file);
  if (!fs.existsSync(full)) {
    errors.push(`宿主文件不存在：${file}`);
    continue;
  }
  const src = fs.readFileSync(full, 'utf8');
  if (!src.includes('@sdonian/liquid-glass-ui')) {
    errors.push(`宿主组件 ${file} 未引用 @sdonian/liquid-glass-ui（存在回退双轨实现风险）`);
  }
}

const hostCss = fs.readFileSync(path.join(hostSkinDir, 'liquid-glass.css'), 'utf8');
if (!hostCss.includes("@sdonian/liquid-glass-ui/styles.css")) {
  errors.push('宿主 liquid-glass.css 未 @import "@sdonian/liquid-glass-ui/styles.css"');
}

if (errors.length) {
  console.error(`✗ @sdonian/liquid-glass-ui 门禁失败（${errors.length} 项）：`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`✓ @sdonian/liquid-glass-ui 门禁通过（exports / @layer / ${hostFiles.length} 个宿主组件与样式全量单轨接入）`);
