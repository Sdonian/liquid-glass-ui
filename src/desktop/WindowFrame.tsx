import { memo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { GlassDepthProvider } from '../provider/LiquidGlassProvider';
import type { GlassAppItem, SnapLayoutId, SnapPreviewZone, SnapState, WindowItem, WindowRect } from './types';
import { WM_MIN_H, WM_MIN_W, getWorkArea, resolveWindowBounds } from './windowManager';

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
const RESIZE_DIRS: ResizeDir[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const SNAP_EDGE_PX = 18;
const SNAP_TOP_PX = 76;
const SNAP_BAR_TRIGGER_Y = 112;
const SNAP_BAR_KEEP_Y = 196;

interface CachedCell {
  layoutId: SnapLayoutId;
  slotIndex: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function collectSnapCells(): CachedCell[] {
  const out: CachedCell[] = [];
  document.querySelectorAll<HTMLElement>('[data-snap-layout][data-snap-slot]').forEach((el) => {
    const layoutId = el.dataset.snapLayout as SnapLayoutId | undefined;
    const slotIndex = Number(el.dataset.snapSlot);
    if (!layoutId || !Number.isInteger(slotIndex) || slotIndex < 0) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      out.push({ layoutId, slotIndex, left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
  });
  return out;
}

function sameSnapZone(a: SnapPreviewZone, b: SnapPreviewZone): boolean {
  if (a === b) return true;
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.kind === 'edge' && b.kind === 'edge') return a.zone === b.zone;
  if (a.kind === 'slot' && b.kind === 'slot') return a.layoutId === b.layoutId && a.slotIndex === b.slotIndex;
  return false;
}

export interface WindowFrameProps {
  win: WindowItem;
  app: GlassAppItem;
  active: boolean;
  vw: number;
  vh: number;
  dockAutoHide?: boolean;
  /** 窗口排布动效的错峰序号（0 起步，供自动平铺/层叠整理/全部最小化交错动画使用） */
  arrangeIndex?: number;
  /** 窗口切换过场激活中（新成为活动窗口的 1.12s 高亮环过场，样式由宿主皮肤提供） */
  switching?: boolean;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize?: (id: string) => void;
  onSnap: (id: string, snap: SnapState, toggle?: boolean) => void;
  onSnapLayoutSlot: (id: string, layoutId: SnapLayoutId, slotIndex: number) => void;
  onCommitRect: (id: string, rect: WindowRect, clearSnap?: boolean) => void;
  onSnapPreview: (zone: SnapPreviewZone) => void;
  onDragTopBar: (open: boolean) => void;
  children: ReactNode;
}

export const WindowFrame = memo(function WindowFrame({
  win,
  app,
  active,
  vw,
  vh,
  dockAutoHide = false,
  arrangeIndex = 0,
  switching = false,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onSnap,
  onSnapLayoutSlot,
  onCommitRect,
  onSnapPreview,
  onDragTopBar,
  children,
}: WindowFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [interacting, setInteracting] = useState(false);
  const bounds = resolveWindowBounds(win, vw, vh, dockAutoHide);

  const toggleMaximize = () => {
    if (onToggleMaximize) onToggleMaximize(win.id);
    else onSnap(win.id, 'maximized', true);
  };

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origRect: WindowRect;
    wasSnapped: boolean;
    moved: boolean;
    curX: number;
    curY: number;
    curW: number;
    curH: number;
    snapZone: SnapPreviewZone;
    topBarOpen: boolean;
    cells: CachedCell[];
    cellsTs: number;
  } | null>(null);

  const resizeRef = useRef<{
    pointerId: number;
    dir: ResizeDir;
    startX: number;
    startY: number;
    orig: WindowRect;
    cur: WindowRect;
  } | null>(null);

  const restoreDomBounds = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.left = `${bounds.x}px`;
    el.style.top = `${bounds.y}px`;
    el.style.width = `${bounds.w}px`;
    el.style.height = `${bounds.h}px`;
  };

  const onTitlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus(win.id);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origRect: bounds,
      wasSnapped: win.snap !== 'none',
      moved: false,
      curX: bounds.x,
      curY: bounds.y,
      curW: bounds.w,
      curH: bounds.h,
      snapZone: null,
      topBarOpen: false,
      cells: [],
      cellsTs: 0,
    };
  };

  const onTitlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) {
      d.moved = true;
      setInteracting(true);
      if (d.wasSnapped) {
        const ratio = Math.max(0.15, Math.min(0.85, (e.clientX - d.origRect.x) / Math.max(1, d.origRect.w)));
        d.curW = win.rect.w;
        d.curH = win.rect.h;
        d.origRect = {
          x: Math.round(e.clientX - d.curW * ratio),
          y: Math.max(getWorkArea(vw, vh, dockAutoHide).top, e.clientY - 18),
          w: d.curW,
          h: d.curH,
        };
        d.startX = e.clientX;
        d.startY = e.clientY;
      }
    }
    const area = getWorkArea(vw, vh, dockAutoHide);
    d.curX = d.origRect.x + (e.clientX - d.startX);
    d.curY = Math.max(area.top - 4, d.origRect.y + (e.clientY - d.startY));
    if (frameRef.current) {
      frameRef.current.style.left = `${Math.round(d.curX)}px`;
      frameRef.current.style.top = `${Math.round(d.curY)}px`;
      frameRef.current.style.width = `${Math.round(d.curW)}px`;
      frameRef.current.style.height = `${Math.round(d.curH)}px`;
    }
    const wantTopBar = d.topBarOpen ? e.clientY <= SNAP_BAR_KEEP_Y : e.clientY <= SNAP_BAR_TRIGGER_Y;
    if (wantTopBar !== d.topBarOpen) {
      d.topBarOpen = wantTopBar;
      d.cells = [];
      onDragTopBar(wantTopBar);
    }

    let zone: SnapPreviewZone = null;
    if (d.topBarOpen) {
      const now = performance.now();
      if (d.cells.length === 0 || now - d.cellsTs > 180) {
        d.cells = collectSnapCells();
        d.cellsTs = now;
      }
      const hit = d.cells.find((c) => e.clientX >= c.left && e.clientX <= c.right && e.clientY >= c.top && e.clientY <= c.bottom);
      if (hit) zone = { kind: 'slot', layoutId: hit.layoutId, slotIndex: hit.slotIndex };
    }
    if (!zone) {
      if (e.clientX <= SNAP_EDGE_PX) zone = { kind: 'edge', zone: 'left' };
      else if (e.clientX >= vw - SNAP_EDGE_PX) zone = { kind: 'edge', zone: 'right' };
      else if (e.clientY <= SNAP_TOP_PX) zone = { kind: 'edge', zone: 'maximized' };
    }
    if (!sameSnapZone(zone, d.snapZone)) {
      d.snapZone = zone;
      onSnapPreview(zone);
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>, commit: boolean) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (d.topBarOpen) onDragTopBar(false);
    onSnapPreview(null);
    setInteracting(false);
    if (!d.moved) return;
    if (!commit) {
      restoreDomBounds();
      return;
    }
    if (d.snapZone?.kind === 'slot') {
      onSnapLayoutSlot(win.id, d.snapZone.layoutId, d.snapZone.slotIndex);
    } else if (d.snapZone?.kind === 'edge') {
      if (d.snapZone.zone === win.snap) {
        restoreDomBounds();
      }
      onSnap(win.id, d.snapZone.zone, false);
    } else {
      onCommitRect(win.id, { x: d.curX, y: d.curY, w: d.curW, h: d.curH }, true);
    }
  };

  const onResizeDown = (dir: ResizeDir) => (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    onFocus(win.id);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    resizeRef.current = { pointerId: e.pointerId, dir, startX: e.clientX, startY: e.clientY, orig: bounds, cur: bounds };
    setInteracting(true);
  };

  const onResizeMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = resizeRef.current;
    if (!r || r.pointerId !== e.pointerId) return;
    const area = getWorkArea(vw, vh, dockAutoHide);
    const minW = Math.min(WM_MIN_W, area.width);
    const minH = Math.min(WM_MIN_H, area.height);
    const dx = e.clientX - r.startX;
    const dy = e.clientY - r.startY;
    let { x, y, w, h } = r.orig;
    if (r.dir.includes('e')) w = Math.max(minW, Math.min(area.left + area.width - x, r.orig.w + dx));
    if (r.dir.includes('s')) h = Math.max(minH, Math.min(area.top + area.height - y, r.orig.h + dy));
    if (r.dir.includes('w')) {
      const nx = Math.max(area.left, Math.min(r.orig.x + r.orig.w - minW, r.orig.x + dx));
      w = r.orig.x + r.orig.w - nx;
      x = nx;
    }
    if (r.dir.includes('n')) {
      const ny = Math.max(area.top, Math.min(r.orig.y + r.orig.h - minH, r.orig.y + dy));
      h = r.orig.y + r.orig.h - ny;
      y = ny;
    }
    r.cur = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
    if (frameRef.current) {
      frameRef.current.style.left = `${r.cur.x}px`;
      frameRef.current.style.top = `${r.cur.y}px`;
      frameRef.current.style.width = `${r.cur.w}px`;
      frameRef.current.style.height = `${r.cur.h}px`;
    }
  };

  const finishResize = (e: ReactPointerEvent<HTMLDivElement>, commit: boolean) => {
    const r = resizeRef.current;
    if (!r || r.pointerId !== e.pointerId) return;
    resizeRef.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    setInteracting(false);
    if (commit) onCommitRect(win.id, r.cur, true);
    else restoreDomBounds();
  };

  const isMax = win.snap === 'maximized';

  return (
    <div
      ref={frameRef}
      data-win-route={win.id}
      role="region"
      aria-label={`${app.label} 窗口`}
      className={`lg-win${active ? ' is-active' : ''}${win.minimized ? ' is-minimized' : ''}${isMax ? ' is-maximized' : ''}${win.snap === 'left' || win.snap === 'right' ? ' is-snapped' : ''}${interacting ? ' is-interacting' : ''}${switching ? ' is-switching' : ''}`}
      style={{ left: bounds.x, top: bounds.y, width: bounds.w, height: bounds.h, zIndex: win.z, '--lg-win-i': Math.min(Math.max(0, arrangeIndex), 8) } as CSSProperties}
      onPointerDownCapture={() => { if (!active) onFocus(win.id); }}
      onFocusCapture={() => { if (!active) onFocus(win.id); }}
    >
      <div
        className="lg-win-bar"
        onPointerDown={onTitlePointerDown}
        onPointerMove={onTitlePointerMove}
        onPointerUp={(e) => finishDrag(e, true)}
        onPointerCancel={(e) => finishDrag(e, false)}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          toggleMaximize();
        }}
      >
        <div className="lg-win-lights" aria-label="窗口控制">
          <button
            type="button"
            className="lg-win-dot is-close"
            aria-label={`关闭「${app.label}」窗口`}
            title="关闭窗口"
            onClick={(e) => { e.stopPropagation(); onClose(win.id); }}
          >
            <svg width="7" height="7" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M1.5 1.5l5 5M6.5 1.5l-5 5" />
            </svg>
          </button>
          <button
            type="button"
            className="lg-win-dot is-min"
            aria-label={`最小化「${app.label}」窗口`}
            title="最小化到 Dock（Alt+↓）"
            onClick={(e) => { e.stopPropagation(); onMinimize(win.id); }}
          >
            <svg width="7" height="7" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M1.5 4h5" />
            </svg>
          </button>
          <button
            type="button"
            className="lg-win-dot is-max"
            aria-label={isMax ? `还原「${app.label}」窗口` : `最大化「${app.label}」窗口`}
            title={isMax ? '还原窗口（Alt+↑）' : '最大化窗口（Alt+↑）'}
            onClick={(e) => { e.stopPropagation(); toggleMaximize(); }}
          >
            <svg width="7" height="7" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              {isMax ? <path d="M2 5.5L5.5 2M2.5 2h3v3" /> : <path d="M4 1.5v5M1.5 4h5" />}
            </svg>
          </button>
        </div>

        <div className="lg-win-title">
          <span className="lg-win-ico" style={{ background: app.accent }} aria-hidden="true">{app.icon}</span>
          <span className="lg-win-name" title={app.label}>{app.label}</span>
          {app.badge != null && <span className="lg-win-badge">{app.badge > 99 ? '99+' : app.badge}</span>}
        </div>

        <div className="lg-win-acts">
          <button
            type="button"
            className={`lg-win-act${win.snap === 'left' ? ' on' : ''}`}
            aria-label="贴靠左半屏"
            title="贴靠左半屏（再次点击还原）"
            onClick={(e) => { e.stopPropagation(); onSnap(win.id, 'left'); }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2.5" width="12" height="11" rx="2" />
              <rect x="3.5" y="4" width="4.5" height="8" rx="0.8" fill="currentColor" stroke="none" />
            </svg>
          </button>
          <button
            type="button"
            className={`lg-win-act${win.snap === 'right' ? ' on' : ''}`}
            aria-label="贴靠右半屏"
            title="贴靠右半屏（再次点击还原）"
            onClick={(e) => { e.stopPropagation(); onSnap(win.id, 'right'); }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2.5" width="12" height="11" rx="2" />
              <rect x="8" y="4" width="4.5" height="8" rx="0.8" fill="currentColor" stroke="none" />
            </svg>
          </button>
          <button
            type="button"
            className={`lg-win-act${isMax ? ' on' : ''}`}
            aria-label={isMax ? '还原窗口' : '最大化窗口'}
            title={isMax ? '还原窗口' : '最大化窗口'}
            onClick={(e) => { e.stopPropagation(); toggleMaximize(); }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              {isMax ? (
                <>
                  <rect x="4.5" y="4.5" width="8.5" height="8.5" rx="1.5" />
                  <path d="M3 10.5V4a1.5 1.5 0 0 1 1.5-1.5H11" />
                </>
              ) : (
                <rect x="2.5" y="3" width="11" height="10" rx="1.8" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* 窗口内提供 GlassDepthProvider depth={1}，内部 GlassSurface/GlassCard 自动禁用冗余模糊 */}
      <div className="lg-win-body lg-scroll">
        <GlassDepthProvider depth={1}>{children}</GlassDepthProvider>
      </div>

      {!isMax && RESIZE_DIRS.map((dir) => (
        <div
          key={dir}
          className={`lg-win-rz is-${dir}`}
          onPointerDown={onResizeDown(dir)}
          onPointerMove={onResizeMove}
          onPointerUp={(e) => finishResize(e, true)}
          onPointerCancel={(e) => finishResize(e, false)}
        />
      ))}
    </div>
  );
});
