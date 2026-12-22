/** @sdonian/liquid-glass-ui 纯函数多窗口状态机单测（打开去重、z-index 压缩、最小化/关闭、贴靠预设溢出收口） */
import assert from 'node:assert/strict';
import {
  WM_BASE_Z,
  applyLayoutPresetToAll,
  cascadeAllWindows,
  clampRect,
  closeWindow,
  createInitialWmState,
  getWorkArea,
  minimizeWindow,
  openOrFocusWindow,
  snapWindow,
  toggleDockWindow,
} from './windowManager.ts';

const VW = 1440;
const VH = 900;

// 1. 初始化 + 打开去重 + 置顶压缩 z-index
let st = createInitialWmState('overview', 'windowed', VW, VH);
assert.equal(st.order.length, 1);
assert.equal(st.activeId, 'overview');
assert.equal(st.windows.overview.z, WM_BASE_Z);

st = openOrFocusWindow(st, 'daily', VW, VH);
st = openOrFocusWindow(st, 'tasks', VW, VH);
st = openOrFocusWindow(st, 'daily', VW, VH); // 重复打开不新增
assert.deepEqual(st.order, ['overview', 'daily', 'tasks']);
assert.equal(st.activeId, 'daily');
assert.equal(st.windows.daily.z, WM_BASE_Z + 2);

// 2. Dock 点击已置顶窗口 → 最小化并把焦点交给次高可见窗口
st = toggleDockWindow(st, 'daily', VW, VH);
assert.equal(st.windows.daily.minimized, true);
assert.equal(st.activeId, 'tasks');

// 再次点击 → 恢复并置顶
st = toggleDockWindow(st, 'daily', VW, VH);
assert.equal(st.windows.daily.minimized, false);
assert.equal(st.activeId, 'daily');

// 3. 左半屏贴靠 + 同方向再次贴靠还原
st = snapWindow(st, 'daily', 'left', true);
assert.equal(st.windows.daily.snap, 'left');
st = snapWindow(st, 'daily', 'left', true);
assert.equal(st.windows.daily.snap, 'none');

// 4. 布局预设（split-2 仅 2 槽，3 个窗口时第 3 个自动最小化）
const preset = applyLayoutPresetToAll(st, 'split-2', VW, VH);
assert.equal(preset.placed, 2);
assert.equal(preset.minimizedOverflow, 1);
st = preset.state;

// 5. 层叠整理恢复全部窗口可见
st = cascadeAllWindows(st, VW, VH);
assert.equal(Object.values(st.windows).every((w) => !w.minimized), true);

// 6. 最小化 & 关闭窗口
st = minimizeWindow(st, 'overview');
assert.equal(st.windows.overview.minimized, true);
st = closeWindow(st, 'overview');
assert.equal(st.windows.overview, undefined);
assert.equal(st.order.includes('overview'), false);

// 7. 异常几何值防御（NaN / Infinity / 负宽高 / 0x0 视口）

const badArea = getWorkArea(Number.NaN, Number.POSITIVE_INFINITY);
assert.ok(Number.isFinite(badArea.width) && badArea.width >= 360);
assert.ok(Number.isFinite(badArea.height) && badArea.height >= 260);

const zeroArea = getWorkArea(0, 0);
assert.ok(zeroArea.width >= 360 && zeroArea.height >= 260);

const clamped = clampRect(
  { x: Number.NaN, y: Number.NEGATIVE_INFINITY, w: Number.NaN, h: Number.POSITIVE_INFINITY },
  VW,
  VH,
);
assert.ok(Number.isFinite(clamped.x) && Number.isFinite(clamped.y));
assert.ok(Number.isFinite(clamped.w) && clamped.w >= 280);
assert.ok(Number.isFinite(clamped.h) && clamped.h >= 240);

console.log('windowManager.test.mjs: PASS');
