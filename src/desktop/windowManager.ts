/** @sdonian/liquid-glass-ui 纯函数多窗口状态机（零模块级可变状态，支持多实例与 SSR） */
import type {
  SnapLayoutDef,
  SnapLayoutId,
  SnapLayoutSlot,
  SnapPreviewZone,
  SnapState,
  WindowItem,
  WindowRect,
  WmState,
  WorkspaceMode,
} from './types';

export const WM_MIN_W = 280;
export const WM_MIN_H = 240;
export const WM_BASE_Z = 20;
export const WM_NARROW_BREAKPOINT = 720;

const TOP_INSET = 78;
const BOTTOM_INSET_PINNED = 104;
const BOTTOM_INSET_AUTOHIDE = 14;
const SIDE_INSET = 14;
const SNAP_GAP = 8;

export const SNAP_LAYOUTS: SnapLayoutDef[] = [
  { id: 'split-2', label: '左右均分', slots: [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }] },
  { id: 'main-side', label: '左主右副', slots: [{ x: 0, y: 0, w: 0.65, h: 1 }, { x: 0.65, y: 0, w: 0.35, h: 1 }] },
  {
    id: 'main-stack',
    label: '左主右上下',
    slots: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: 'grid-2x2',
    label: '四宫格',
    slots: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: 'cols-3',
    label: '三栏均分',
    slots: [
      { x: 0, y: 0, w: 1 / 3, h: 1 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 1 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 1 },
    ],
  },
  {
    id: 'center-focus',
    label: '居中主栏',
    slots: [
      { x: 0, y: 0, w: 0.2, h: 1 },
      { x: 0.2, y: 0, w: 0.6, h: 1 },
      { x: 0.8, y: 0, w: 0.2, h: 1 },
    ],
    fillOrder: [1, 0, 2],
  },
];

const CENTER_FOCUS_NARROW: SnapLayoutSlot[] = [
  { x: 0, y: 0, w: 0.25, h: 1 },
  { x: 0.25, y: 0, w: 0.5, h: 1 },
  { x: 0.75, y: 0, w: 0.25, h: 1 },
];

const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);

export function getWorkArea(vw: number, vh: number, dockAutoHide = false) {
  const safeVw = Math.max(0, finiteOr(vw, 1280));
  const safeVh = Math.max(0, finiteOr(vh, 800));
  const bottom = dockAutoHide ? BOTTOM_INSET_AUTOHIDE : BOTTOM_INSET_PINNED;
  return {
    left: SIDE_INSET,
    top: TOP_INSET,
    width: Math.max(360, safeVw - SIDE_INSET * 2),
    height: Math.max(260, safeVh - TOP_INSET - bottom),
  };
}

export function clampRect(rect: WindowRect, vw: number, vh: number, dockAutoHide = false): WindowRect {
  const area = getWorkArea(vw, vh, dockAutoHide);
  const rawW = finiteOr(rect?.w, Math.min(960, area.width));
  const rawH = finiteOr(rect?.h, Math.min(640, area.height));
  const w = Math.max(Math.min(WM_MIN_W, area.width), Math.min(Math.round(rawW), area.width));
  const h = Math.max(Math.min(WM_MIN_H, area.height), Math.min(Math.round(rawH), area.height));
  const minX = area.left - Math.max(0, w - 140);
  const maxX = area.left + area.width - Math.min(140, w);
  const minY = area.top;
  const maxY = Math.max(area.top, area.top + area.height - 56);
  const rawX = finiteOr(rect?.x, area.left);
  const rawY = finiteOr(rect?.y, area.top);
  return {
    x: Math.max(minX, Math.min(Math.round(rawX), maxX)),
    y: Math.max(minY, Math.min(Math.round(rawY), maxY)),
    w,
    h,
  };
}

export function computeDefaultRect(index: number, vw: number, vh: number, dockAutoHide = false): WindowRect {
  const area = getWorkArea(vw, vh, dockAutoHide);
  const w = Math.max(Math.min(WM_MIN_W, area.width), Math.min(1100, Math.round(area.width * 0.72)));
  const h = Math.max(Math.min(WM_MIN_H, area.height), Math.min(740, Math.round(area.height * 0.8)));
  const slot = index % 7;
  const baseX = area.left + Math.max(0, Math.round((area.width - w) / 2)) - 42 + slot * 28;
  const baseY = area.top + Math.max(0, Math.round((area.height - h) / 2)) - 28 + slot * 28;
  return clampRect({ x: baseX, y: baseY, w, h }, vw, vh, dockAutoHide);
}

export function resolveWindowBounds(win: WindowItem, vw: number, vh: number, dockAutoHide = false): WindowRect {
  const area = getWorkArea(vw, vh, dockAutoHide);
  if (win.snap === 'maximized') return { x: area.left, y: area.top, w: area.width, h: area.height };
  if (win.snap === 'left') {
    const half = Math.floor((area.width - SNAP_GAP) / 2);
    return { x: area.left, y: area.top, w: half, h: area.height };
  }
  if (win.snap === 'right') {
    const halfLeft = Math.floor((area.width - SNAP_GAP) / 2);
    return { x: area.left + halfLeft + SNAP_GAP, y: area.top, w: area.width - SNAP_GAP - halfLeft, h: area.height };
  }
  return clampRect(win.rect, vw, vh, dockAutoHide);
}

export function resolveLayoutSlotRect(
  layoutId: SnapLayoutId,
  slotIndex: number,
  vw: number,
  vh: number,
  dockAutoHide = false,
): WindowRect {
  const area = getWorkArea(vw, vh, dockAutoHide);
  const def = SNAP_LAYOUTS.find((l) => l.id === layoutId) ?? SNAP_LAYOUTS[0];
  const slots = layoutId === 'center-focus' && area.width < 1100 ? CENTER_FOCUS_NARROW : def.slots;
  const slot = slots[slotIndex] ?? slots[0];
  const halfGap = Math.floor(SNAP_GAP / 2);
  const rawLeft = Math.round(area.left + slot.x * area.width);
  const rawRight = Math.round(area.left + (slot.x + slot.w) * area.width);
  const rawTop = Math.round(area.top + slot.y * area.height);
  const rawBottom = Math.round(area.top + (slot.y + slot.h) * area.height);
  const x = slot.x > 0.001 ? rawLeft + halfGap : area.left;
  const right = slot.x + slot.w < 0.999 ? rawRight - halfGap : area.left + area.width;
  const y = slot.y > 0.001 ? rawTop + halfGap : area.top;
  const bottom = slot.y + slot.h < 0.999 ? rawBottom - halfGap : area.top + area.height;
  return { x, y, w: Math.max(160, right - x), h: Math.max(180, bottom - y) };
}

export function resolveSnapPreviewRect(target: Exclude<SnapPreviewZone, null>, vw: number, vh: number, dockAutoHide = false): WindowRect {
  if (target.kind === 'slot') return resolveLayoutSlotRect(target.layoutId, target.slotIndex, vw, vh, dockAutoHide);
  const area = getWorkArea(vw, vh, dockAutoHide);
  if (target.zone === 'maximized') return { x: area.left, y: area.top, w: area.width, h: area.height };
  const halfLeft = Math.floor((area.width - SNAP_GAP) / 2);
  if (target.zone === 'left') return { x: area.left, y: area.top, w: halfLeft, h: area.height };
  return { x: area.left + halfLeft + SNAP_GAP, y: area.top, w: area.width - SNAP_GAP - halfLeft, h: area.height };
}

function normalizeZ(windows: Record<string, WindowItem>, topId?: string | null): Record<string, WindowItem> {
  const list = Object.values(windows).sort((a, b) => {
    if (topId && a.id === topId) return 1;
    if (topId && b.id === topId) return -1;
    return a.z - b.z;
  });
  const next: Record<string, WindowItem> = {};
  list.forEach((w, idx) => {
    next[w.id] = { ...w, z: WM_BASE_Z + idx };
  });
  return next;
}

function pickTopVisible(windows: Record<string, WindowItem>): string | null {
  const visible = Object.values(windows).filter((w) => !w.minimized);
  if (!visible.length) return null;
  visible.sort((a, b) => b.z - a.z);
  return visible[0].id;
}

export function createInitialWmState(initialId: string, mode: WorkspaceMode, vw: number, vh: number, dockAutoHide = false): WmState {
  const rect = computeDefaultRect(0, vw, vh, dockAutoHide);
  return {
    mode,
    windows: { [initialId]: { id: initialId, rect, minimized: false, snap: 'none', z: WM_BASE_Z } },
    order: [initialId],
    activeId: initialId,
  };
}

export function openOrFocusWindow(state: WmState, id: string, vw: number, vh: number, dockAutoHide = false): WmState {
  const existing = state.windows[id];
  if (existing) {
    if (!existing.minimized && state.activeId === id) return state;
    const updated = { ...state.windows, [id]: { ...existing, minimized: false } };
    return { ...state, windows: normalizeZ(updated, id), activeId: id };
  }
  const rect = computeDefaultRect(state.order.length, vw, vh, dockAutoHide);
  const updated: Record<string, WindowItem> = { ...state.windows, [id]: { id, rect, minimized: false, snap: 'none', z: WM_BASE_Z + state.order.length } };
  return { ...state, windows: normalizeZ(updated, id), order: [...state.order, id], activeId: id };
}

export function toggleDockWindow(state: WmState, id: string, vw: number, vh: number, dockAutoHide = false): WmState {
  const existing = state.windows[id];
  if (!existing) return openOrFocusWindow(state, id, vw, vh, dockAutoHide);
  if (!existing.minimized && state.activeId === id) return minimizeWindow(state, id);
  return openOrFocusWindow(state, id, vw, vh, dockAutoHide);
}

export function minimizeWindow(state: WmState, id: string): WmState {
  const existing = state.windows[id];
  if (!existing || existing.minimized) return state;
  const windows = { ...state.windows, [id]: { ...existing, minimized: true } };
  return { ...state, windows, activeId: pickTopVisible(windows) };
}

export function closeWindow(state: WmState, id: string): WmState {
  if (!state.windows[id]) return state;
  const windows = { ...state.windows };
  delete windows[id];
  const order = state.order.filter((x) => x !== id);
  const normalized = normalizeZ(windows);
  return { ...state, windows: normalized, order, activeId: pickTopVisible(normalized) };
}

export function snapWindow(state: WmState, id: string, snap: SnapState, toggle = true): WmState {
  const existing = state.windows[id];
  if (!existing) return state;
  const nextSnap: SnapState = toggle && existing.snap === snap ? 'none' : snap;
  const windows = normalizeZ({ ...state.windows, [id]: { ...existing, minimized: false, snap: nextSnap } }, id);
  return { ...state, windows, activeId: id };
}

export function updateWindowRect(state: WmState, id: string, rect: WindowRect, vw: number, vh: number, dockAutoHide = false, clearSnap = true): WmState {
  const existing = state.windows[id];
  if (!existing) return state;
  const clamped = clampRect(rect, vw, vh, dockAutoHide);
  const windows = normalizeZ(
    { ...state.windows, [id]: { ...existing, rect: clamped, minimized: false, snap: clearSnap ? 'none' : existing.snap } },
    id,
  );
  return { ...state, windows, activeId: id };
}

export function applyLayoutSlotToWindow(
  state: WmState,
  id: string,
  layoutId: SnapLayoutId,
  slotIndex: number,
  vw: number,
  vh: number,
  dockAutoHide = false,
): WmState {
  const opened = openOrFocusWindow(state, id, vw, vh, dockAutoHide);
  const rect = resolveLayoutSlotRect(layoutId, slotIndex, vw, vh, dockAutoHide);
  return updateWindowRect(opened, id, rect, vw, vh, dockAutoHide, true);
}

export function applyLayoutPresetToAll(
  state: WmState,
  layoutId: SnapLayoutId,
  vw: number,
  vh: number,
  dockAutoHide = false,
): { state: WmState; placed: number; minimizedOverflow: number } {
  const def = SNAP_LAYOUTS.find((l) => l.id === layoutId) ?? SNAP_LAYOUTS[0];
  const sorted = Object.values(state.windows).sort((a, b) => {
    if (a.minimized !== b.minimized) return a.minimized ? 1 : -1;
    return b.z - a.z;
  });
  if (sorted.length === 0) return { state, placed: 0, minimizedOverflow: 0 };
  const fillOrder = def.fillOrder ?? def.slots.map((_, i) => i);
  const nextWindows = { ...state.windows };
  let placed = 0;
  let minimizedOverflow = 0;
  sorted.forEach((win, i) => {
    if (i < fillOrder.length) {
      const slotIdx = fillOrder[i];
      nextWindows[win.id] = {
        ...win,
        minimized: false,
        snap: 'none',
        rect: resolveLayoutSlotRect(layoutId, slotIdx, vw, vh, dockAutoHide),
      };
      placed++;
    } else {
      nextWindows[win.id] = { ...win, minimized: true };
      minimizedOverflow++;
    }
  });
  const topId = sorted[0]?.id ?? null;
  return {
    state: { ...state, windows: normalizeZ(nextWindows, topId), activeId: topId },
    placed,
    minimizedOverflow,
  };
}

export function cascadeAllWindows(state: WmState, vw: number, vh: number, dockAutoHide = false): WmState {
  const nextWindows: Record<string, WindowItem> = {};
  state.order.forEach((id, idx) => {
    const win = state.windows[id];
    if (!win) return;
    nextWindows[id] = {
      ...win,
      minimized: false,
      snap: 'none',
      rect: computeDefaultRect(idx, vw, vh, dockAutoHide),
      z: WM_BASE_Z + idx,
    };
  });
  const topId = state.order[state.order.length - 1] ?? null;
  return { ...state, windows: normalizeZ(nextWindows, topId), activeId: topId };
}
