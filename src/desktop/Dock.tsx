import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GlassAppItem, WmState } from './types';

const LONG_PRESS_MS = 260;
const DOCK_MAX_RATIO = 0.62;
const DOCK_RATIO_FROM = 1600;
const MORE_ITEM_W = 44;
const COMPACT_FROM = 720;
const dockMaxWidth = (vw: number): number =>
  vw >= DOCK_RATIO_FROM ? Math.min(vw - 104, Math.round(vw * DOCK_MAX_RATIO)) : vw - 104;

export interface DockProps {
  /** 应用列表 */
  apps: GlassAppItem[];
  /** 当前激活的应用 ID */
  activeId?: string | null;
  /** 独立使用模式：已打开的应用 ID 列表（展示实心指示点） */
  openIds?: string[];
  /** 独立使用模式：已最小化的应用 ID 列表（展示空心指示点） */
  minimizedIds?: string[];
  /** 可选：显式指定固定应用顺序（传入后启用固定区 + 分隔线 + 动态已打开页签区 + 折叠「更多」） */
  pinnedIds?: string[];
  /** 桌面集成模式：是否处于多窗口模式 */
  windowedMode?: boolean;
  /** 桌面集成模式：窗口管理器状态（可选，不传即可完全独立使用） */
  wm?: WmState;
  /** 定位方式：fixed（默认，贴底悬浮）/ inline（流式嵌入页面或预览容器） */
  position?: 'fixed' | 'inline';
  /** 是否在图标下方常显文字标签（默认 true；传 false 则仅悬停显示胶囊提示） */
  showLabels?: boolean;
  /** 标签显示模式：responsive 会渲染 full/short 双标签供响应式 CSS 控制 */
  labelMode?: 'hover' | 'always' | 'responsive';
  /** 是否开启贴边自动隐藏（仅 position="fixed" 生效） */
  autoHide?: boolean;
  /** 临时强制展开自动隐藏的 Dock（例如最小化窗口飞入 Dock 动效期间） */
  forceVisible?: boolean;
  /** 启动台是否处于打开状态（用于高亮启动台图标并保持 Dock 展开） */
  launchpadOpen?: boolean;
  /** 不允许关闭的应用 ID 列表（例如单页模式下的首页） */
  unclosableIds?: string[];
  /** 不允许右键取消固定的应用 ID 列表 */
  unpinnableIds?: string[];
  /** 点击应用图标回调 */
  onSelect: (id: string) => void;
  /** 关闭已打开应用/窗口回调（传入后支持悬浮 × 与中键关闭） */
  onCloseApp?: (id: string) => void;
  /** 右键固定/取消固定回调 */
  onTogglePin?: (id: string) => void;
  /** 长按拖拽固定区图标完成重排回调 */
  onReorderPinned?: (nextPinnedIds: string[]) => void;
  /** 点击左侧启动台按钮回调（不传则隐藏启动台入口） */
  onOpenLaunchpad?: () => void;
  /** 切换贴边自动隐藏回调（不传则隐藏右侧固定/隐藏按钮） */
  onToggleAutoHide?: () => void;
}

export const Dock = memo(function Dock({
  apps,
  activeId = null,
  openIds,
  minimizedIds,
  pinnedIds,
  windowedMode = false,
  wm,
  position = 'fixed',
  showLabels = true,
  labelMode,
  autoHide = false,
  forceVisible = false,
  launchpadOpen = false,
  unclosableIds = [],
  unpinnableIds = [],
  onSelect,
  onCloseApp,
  onTogglePin,
  onReorderPinned,
  onOpenLaunchpad,
  onToggleAutoHide,
}: DockProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const pinnedRef = useRef<HTMLDivElement | null>(null);
  const effectiveAutoHide = position === 'fixed' && autoHide;
  const resolvedLabelMode = labelMode ?? (showLabels ? 'always' : 'hover');

  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps]);
  const openSet = useMemo(() => new Set(openIds ?? []), [openIds]);
  const minSet = useMemo(() => new Set(minimizedIds ?? []), [minimizedIds]);
  const unclosableSet = useMemo(() => new Set(unclosableIds), [unclosableIds]);
  const unpinnableSet = useMemo(() => new Set(unpinnableIds), [unpinnableIds]);

  /* ---------- 长按拖拽重排固定项 ---------- */
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [previewOrder, setPreviewOrder] = useState<string[] | null>(null);
  const suppressClickRef = useRef(false);
  const sessionRef = useRef<{
    key: string;
    pointerId: number;
    startX: number;
    startY: number;
    grabOffsetX: number;
    centers: number[];
    order: string[];
    active: boolean;
    timer: number | null;
    btnEl: HTMLButtonElement | null;
  } | null>(null);

  useEffect(() => () => {
    if (sessionRef.current?.timer != null) window.clearTimeout(sessionRef.current.timer);
  }, []);

  const basePinned = useMemo<string[]>(() => {
    if (pinnedIds) return pinnedIds.filter((id) => appMap.has(id));
    return apps
      .filter((a) => a.pinned !== false || (windowedMode && !!wm?.windows[a.id]) || openSet.has(a.id))
      .map((a) => a.id);
  }, [pinnedIds, apps, appMap, windowedMode, wm, openSet]);

  const clearDragSession = useCallback(
    (commit: boolean) => {
      const s = sessionRef.current;
      if (!s) return;
      if (s.timer != null) window.clearTimeout(s.timer);
      const wasActive = s.active;
      const finalOrder = s.order;
      sessionRef.current = null;
      if (s.btnEl) s.btnEl.style.transform = '';
      setDragKey(null);
      setPreviewOrder(null);
      if (wasActive) {
        suppressClickRef.current = true;
        window.setTimeout(() => { suppressClickRef.current = false; }, 0);
        if (commit && onReorderPinned && finalOrder.some((k, i) => k !== basePinned[i])) {
          onReorderPinned(finalOrder);
        }
      }
    },
    [basePinned, onReorderPinned],
  );

  const shownPinned = previewOrder ?? basePinned;
  const pinnedSet = useMemo(() => new Set(basePinned), [basePinned]);

  const dynamicTabs = useMemo<string[]>(() => {
    if (!pinnedIds) return [];
    const sourceOpen = openIds ?? (wm ? wm.order : []);
    return sourceOpen.filter((id) => !pinnedSet.has(id) && appMap.has(id));
  }, [pinnedIds, openIds, wm, pinnedSet, appMap]);

  /* ---------- 宽屏页签折叠 & 窄屏横向滑动 ---------- */
  const [vw, setVw] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1440));
  useEffect(() => {
    if (position !== 'fixed') return;
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => setVw(window.innerWidth), 150);
    };
    window.addEventListener('resize', onResize);
    return () => { window.clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, [position]);

  const compact = position === 'fixed' && vw <= COMPACT_FROM;
  const fitKey = `${vw}|${basePinned.join(',')}|${dynamicTabs.join(',')}`;
  const [fit, setFit] = useState<{ key: string; n: number } | null>(null);
  const folded = position === 'fixed' && !compact && fit && fit.key === fitKey ? fit.n : dynamicTabs.length;
  const currentKey = activeId ?? '';

  const shownAt = useCallback(
    (n: number): number[] => {
      const idx = Array.from({ length: n }, (_, i) => i);
      const cur = dynamicTabs.indexOf(currentKey);
      if (n > 0 && cur >= n) idx[idx.length - 1] = cur;
      return idx;
    },
    [dynamicTabs, currentKey],
  );

  useLayoutEffect(() => {
    if (position !== 'fixed' || compact || dynamicTabs.length === 0) return;
    if (fit && fit.key === fitKey) return;
    const all = dynamicTabs.length;
    const shell = shellRef.current;
    const dock = shell?.querySelector<HTMLElement>('.lg-dock');
    const items = shell ? [...shell.querySelectorAll<HTMLElement>('.lg-dock-tabs-group > [data-dock-key]')] : [];
    let n = all;
    if (dock && all > 0 && items.length === all) {
      const ds = getComputedStyle(dock);
      const gap = parseFloat(ds.columnGap || ds.gap) || 0;
      const others = [...dock.children].filter((el) => !el.classList.contains('lg-dock-tabs-group')) as HTMLElement[];
      const base = others.reduce((a, el) => a + el.offsetWidth, 0) + gap * others.length;
      const widths = items.map((el) => el.offsetWidth);
      const max = dockMaxWidth(vw) - parseFloat(ds.paddingLeft) - parseFloat(ds.paddingRight) - 10;
      const widthAt = (idx: number[]) =>
        base + idx.reduce((a, i) => a + widths[i], 0) + gap * Math.max(0, idx.length - 1);
      if (widthAt(shownAt(all)) > max) {
        for (n = all - 1; n >= 0; n--) {
          if (widthAt(shownAt(n)) + gap + MORE_ITEM_W <= max) break;
        }
      }
    }
    const finalN = Math.max(0, n);
    setFit((prev) => (prev && prev.key === fitKey && prev.n === finalN ? prev : { key: fitKey, n: finalN }));
  }, [position, compact, fit, fitKey, dynamicTabs, shownAt, vw]);

  const shownIdx = shownAt(folded);
  const shownDynamic = shownIdx.map((i) => dynamicTabs[i]);
  const hiddenDynamic = dynamicTabs.filter((_, i) => !shownIdx.includes(i));

  /* 紧凑档：Dock 超宽时自动将当前激活项滑入视野 */
  useEffect(() => {
    if (!compact) return;
    const dock = shellRef.current?.querySelector<HTMLElement>('.lg-dock');
    const cur = dock?.querySelector<HTMLElement>('.lg-dock-item.active, .lg-dock-item.is-active');
    if (!dock || !cur || dock.scrollWidth <= dock.clientWidth + 1) return;
    const dr = dock.getBoundingClientRect();
    const cr = cur.getBoundingClientRect();
    const left = cr.left - dr.left + dock.scrollLeft;
    const right = left + cr.width;
    const pad = 10;
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';
    if (left - pad < dock.scrollLeft) dock.scrollTo({ left: Math.max(0, left - pad), behavior });
    else if (right + pad > dock.scrollLeft + dock.clientWidth) {
      dock.scrollTo({ left: right + pad - dock.clientWidth, behavior });
    }
  }, [compact, currentKey, fitKey]);

  /* 「更多」折叠清单 */
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => { setMoreOpen(false); }, [currentKey]);
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  /* ---------- 贴边自动隐藏 ---------- */
  const [dockRevealed, setDockRevealed] = useState(false);
  const revealedRef = useRef(false);
  revealedRef.current = dockRevealed;
  const hideTimerRef = useRef<number | null>(null);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current != null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const revealDock = useCallback(() => {
    clearHideTimer();
    if (!revealedRef.current) setDockRevealed(true);
  }, [clearHideTimer]);

  const scheduleHideDock = useCallback(() => {
    if (hideTimerRef.current != null) return;
    hideTimerRef.current = window.setTimeout(() => {
      hideTimerRef.current = null;
      setDockRevealed(false);
    }, 260);
  }, []);

  useEffect(() => () => clearHideTimer(), [clearHideTimer]);

  useEffect(() => {
    if (!effectiveAutoHide) {
      clearHideTimer();
      setDockRevealed(false);
      return;
    }
    const onPointerMove = (e: PointerEvent) => {
      const vh = window.innerHeight;
      if (e.clientY >= vh - 16) {
        revealDock();
        return;
      }
      if (revealedRef.current) {
        const rect = shellRef.current?.getBoundingClientRect();
        const inDock = rect
          ? e.clientX >= rect.left - 8 && e.clientX <= rect.right + 8 && e.clientY >= rect.top - 8
          : false;
        if (inDock) clearHideTimer();
        else scheduleHideDock();
      }
    };
    const onWindowLeave = () => {
      if (revealedRef.current) scheduleHideDock();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onWindowLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onWindowLeave);
    };
  }, [effectiveAutoHide, clearHideTimer, revealDock, scheduleHideDock]);

  const dockVisible = !effectiveAutoHide || dockRevealed || forceVisible || moreOpen || launchpadOpen || !!dragKey;

  const renderDockItem = (id: string, isDynamic: boolean) => {
    const app = appMap.get(id);
    if (!app) return null;

    const win = windowedMode && wm ? wm.windows[id] : undefined;
    const isActive = activeId === id;
    const isOpen = wm
      ? windowedMode
        ? !!win
        : isActive
      : openIds
        ? openSet.has(id)
        : isActive;
    const isMin = wm ? !!win?.minimized : windowedMode && isOpen && minSet.has(id);
    const hasBadge = typeof app.badge === 'number' && app.badge >= 0;
    const canClose = !!onCloseApp && isOpen && !unclosableSet.has(id);
    const canReorder = !!onReorderPinned && !isDynamic && shownPinned.length > 1 && !compact;
    const isDragging = dragKey === id;
    const short = app.shortLabel || app.label;
    const wideShort = !/[\u3400-\u9fff]/.test(short) && short.length >= 7;

    const reorderHint = canReorder ? '（长按拖拽调换位置）' : '';
    const unpinHint = canReorder ? '（长按拖拽调换位置 · 右键取消固定）' : '（右键取消固定）';
    const tooltipTitle = onTogglePin
      ? `${app.label}${unpinnableSet.has(id) ? reorderHint : isDynamic ? '（右键固定到 Dock · 中键关闭）' : unpinHint}`
      : app.label;

    return (
      <div
        key={id}
        data-dock-key={id}
        className={[
          'lg-dock-item',
          isActive ? 'active is-active' : '',
          isOpen ? 'running is-open' : '',
          isMin ? 'minimized is-minimized' : '',
          isDynamic ? 'dynamic' : '',
          isDragging ? 'dragging' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {resolvedLabelMode !== 'always' && (
          <span className="lg-dock-tip" role="tooltip">
            {app.label}
            {isMin && <em className="lg-dock-tip-n">最小化</em>}
            {!isMin && hasBadge && <em className="lg-dock-tip-n">{app.badge}</em>}
          </span>
        )}

        {canClose && !dragKey && (
          <button
            type="button"
            className="lg-dock-close"
            aria-label={`关闭「${app.label}」${windowedMode ? '窗口' : '标签页'}`}
            title={`关闭「${app.label}」${windowedMode ? '窗口' : '标签页'}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onCloseApp(id);
            }}
          >
            ✕
          </button>
        )}

        <button
          type="button"
          className="lg-dock-btn"
          aria-label={app.label}
          aria-current={isActive ? 'page' : undefined}
          title={tooltipTitle}
          style={{ background: app.accent }}
          onClick={() => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
              return;
            }
            onSelect(id);
          }}
          onMouseDown={(e) => {
            if (e.button === 1 && canClose) e.preventDefault();
          }}
          onPointerDown={(e) => {
            if (!canReorder) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            const groupEl = pinnedRef.current;
            if (!groupEl) return;
            const nodes = [...groupEl.querySelectorAll<HTMLElement>('[data-dock-key]')];
            const centers = nodes.map((n) => {
              const r = n.getBoundingClientRect();
              return r.left + r.width / 2;
            });
            const startIdx = basePinned.indexOf(id);
            if (startIdx < 0 || centers.length !== basePinned.length) return;
            const btnEl = e.currentTarget;
            const pointerId = e.pointerId;
            const startX = e.clientX;
            const startY = e.clientY;
            const grabOffsetX = startX - centers[startIdx];
            const timer = window.setTimeout(() => {
              const s = sessionRef.current;
              if (!s || s.key !== id) return;
              s.active = true;
              try { btnEl.setPointerCapture(pointerId); } catch { /* ignore */ }
              setPreviewOrder([...s.order]);
              setDragKey(id);
            }, LONG_PRESS_MS);
            sessionRef.current = {
              key: id,
              pointerId,
              startX,
              startY,
              grabOffsetX,
              centers,
              order: [...basePinned],
              active: false,
              timer,
              btnEl,
            };
          }}
          onPointerMove={(e) => {
            const s = sessionRef.current;
            if (!s || s.key !== id || s.pointerId !== e.pointerId) return;
            if (!s.active) {
              if (Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > 8) {
                clearDragSession(false);
              }
              return;
            }
            const targetCenterX = e.clientX - s.grabOffsetX;
            let nearest = s.order.indexOf(id);
            let bestDist = Infinity;
            for (let i = 0; i < s.centers.length; i++) {
              const dist = Math.abs(targetCenterX - s.centers[i]);
              if (dist < bestDist) {
                bestDist = dist;
                nearest = i;
              }
            }
            const curIdx = s.order.indexOf(id);
            if (nearest !== curIdx && curIdx >= 0) {
              const next = [...s.order];
              next.splice(curIdx, 1);
              next.splice(nearest, 0, id);
              s.order = next;
              setPreviewOrder(next);
            }
            const idx = s.order.indexOf(id);
            const dx = targetCenterX - (s.centers[idx] ?? targetCenterX);
            const dy = Math.max(-18, Math.min(8, e.clientY - s.startY));
            if (s.btnEl) s.btnEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.14)`;
          }}
          onPointerUp={(e) => {
            const s = sessionRef.current;
            if (!s || s.key !== id || s.pointerId !== e.pointerId) return;
            if (s.active) {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            }
            clearDragSession(true);
          }}
          onPointerCancel={(e) => {
            const s = sessionRef.current;
            if (!s || s.key !== id || s.pointerId !== e.pointerId) return;
            clearDragSession(false);
          }}
          onAuxClick={(e) => {
            if (e.button === 1 && canClose) {
              e.preventDefault();
              onCloseApp(id);
            }
          }}
          onContextMenu={(e) => {
            if (dragKey) { e.preventDefault(); return; }
            if (!onTogglePin || unpinnableSet.has(id)) return;
            e.preventDefault();
            onTogglePin(id);
          }}
        >
          {app.icon}
          {hasBadge && (
            <span className="lg-dock-bdg lg-dock-badge" aria-label={`${app.badge} 条`}>
              {app.badge! > 99 ? '99+' : app.badge}
            </span>
          )}
        </button>

        {resolvedLabelMode === 'responsive' && (
          <span className={`lg-dock-label${wideShort ? ' lg-dock-label-wide' : ''}`} aria-hidden="true">
            <span className="lg-dock-label-full">{app.label}</span>
            <span className="lg-dock-label-short">{short}</span>
          </span>
        )}
        {resolvedLabelMode === 'always' && <span className="lg-dock-lbl">{app.label}</span>}
        <span className="lg-dock-dot" aria-hidden="true" />
      </div>
    );
  };

  return (
    <>
      {effectiveAutoHide && (
        <div
          className={`lg-dock-hotzone${dockVisible ? ' is-open' : ''}`}
          onClick={revealDock}
          aria-hidden={dockVisible}
          title="移至底边或点击呼出 Dock"
        >
          <span className="lg-dock-handle" />
        </div>
      )}
      <div
        ref={shellRef}
        className={[
          'lg-dock-shell',
          position === 'inline' ? 'is-inline' : '',
          effectiveAutoHide ? 'is-autohide' : '',
          dockVisible ? 'is-revealed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="navigation"
        aria-label="底部应用 Dock 与已打开标签"
        onFocusCapture={effectiveAutoHide ? revealDock : undefined}
        onBlurCapture={
          effectiveAutoHide
            ? (e) => {
                if (!shellRef.current?.contains(e.relatedTarget as Node | null)) scheduleHideDock();
              }
            : undefined
        }
      >
        <div className="lg-dock">
          {onOpenLaunchpad && (
            <>
              <div className={`lg-dock-item${launchpadOpen ? ' active is-active' : ''}`}>
                {resolvedLabelMode !== 'always' && <span className="lg-dock-tip" role="tooltip">全部应用</span>}
                <button
                  type="button"
                  className="lg-dock-btn lg-dock-launchpad"
                  aria-label="打开全部应用启动台"
                  aria-expanded={launchpadOpen}
                  onClick={onOpenLaunchpad}
                >
                  <span className="lg-lp-grid-ico" aria-hidden="true">
                    <i /><i /><i />
                    <i /><i /><i />
                    <i /><i /><i />
                  </span>
                </button>
                {resolvedLabelMode === 'responsive' && (
                  <span className="lg-dock-label" aria-hidden="true">
                    <span className="lg-dock-label-full">全部应用</span>
                    <span className="lg-dock-label-short">应用</span>
                  </span>
                )}
                {resolvedLabelMode === 'always' && <span className="lg-dock-lbl">全部应用</span>}
                <span className="lg-dock-dot" aria-hidden="true" />
              </div>
              <span className="lg-dock-sep" aria-hidden="true" />
            </>
          )}

          {/* 固定常用应用区 */}
          <div className="lg-dock-group" ref={pinnedRef}>
            {shownPinned.map((id) => renderDockItem(id, false))}
          </div>

          {/* 动态已打开页签区（放不下的折叠进「更多」） */}
          {dynamicTabs.length > 0 && (
            <>
              <span className="lg-dock-sep" aria-hidden="true" />
              <div className="lg-dock-group lg-dock-tabs-group">
                {shownDynamic.map((id) => renderDockItem(id, true))}
                {hiddenDynamic.length > 0 && (
                  <div
                    ref={moreRef}
                    className={`lg-dock-item lg-dock-item-more${moreOpen ? ' open' : ''}${hiddenDynamic.includes(currentKey) ? ' has-active' : ''}`}
                  >
                    <button
                      type="button"
                      className="lg-dock-btn lg-dock-more"
                      aria-label={`更多已打开的模块（${hiddenDynamic.length} 个）`}
                      aria-haspopup="menu"
                      aria-expanded={moreOpen}
                      onClick={() => setMoreOpen((v) => !v)}
                    >
                      ⋯
                    </button>
                    {resolvedLabelMode === 'responsive' && (
                      <span className="lg-dock-label" aria-hidden="true">
                        <span className="lg-dock-label-full">更多 {hiddenDynamic.length}</span>
                        <span className="lg-dock-label-short">更多</span>
                      </span>
                    )}
                    {resolvedLabelMode === 'always' && <span className="lg-dock-lbl">更多 {hiddenDynamic.length}</span>}
                    {moreOpen && (
                      <div className="lg-dock-more-pop" role="menu" aria-label="更多已打开的模块">
                        {hiddenDynamic.map((id) => {
                          const app = appMap.get(id);
                          if (!app) return null;
                          const rowActive = activeId === id;
                          const rowClosable = !!onCloseApp && !unclosableSet.has(id);
                          return (
                            <div key={id} className={`lg-dock-more-row${rowActive ? ' active' : ''}`}>
                              <button
                                type="button"
                                role="menuitem"
                                className="lg-dock-more-go"
                                onClick={() => {
                                  setMoreOpen(false);
                                  onSelect(id);
                                }}
                              >
                                <span style={{ display: 'inline-flex', alignItems: 'center' }} aria-hidden="true">{app.icon}</span>
                                <span>{app.label}</span>
                              </button>
                              {rowClosable && (
                                <button
                                  type="button"
                                  className="lg-dock-more-close"
                                  aria-label={`关闭「${app.label}」${windowedMode ? '窗口' : '标签页'}`}
                                  title={`关闭「${app.label}」${windowedMode ? '窗口' : '标签页'}`}
                                  onClick={() => onCloseApp(id)}
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {onToggleAutoHide && (
            <>
              <span className="lg-dock-sep" aria-hidden="true" />
              <div className={`lg-dock-item lg-dock-item-pin${autoHide ? ' active' : ''}`}>
                {resolvedLabelMode !== 'always' && (
                  <span className="lg-dock-tip" role="tooltip">
                    {autoHide ? '固定常驻 Dock' : '贴边自动隐藏'}
                  </span>
                )}
                <button
                  type="button"
                  className={`lg-dock-btn lg-dock-pin-btn${autoHide ? '' : ' is-active'}`}
                  aria-label={autoHide ? '取消贴边隐藏，固定常驻 Dock' : '开启 Dock 贴边自动隐藏'}
                  aria-pressed={autoHide}
                  title={autoHide ? '当前：贴边自动隐藏 · 点击恢复常驻' : '当前：常驻显示 · 点击贴边自动隐藏'}
                  onClick={onToggleAutoHide}
                >
                  {autoHide ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 20h16" />
                      <path d="M12 16V4" />
                      <path d="M7 9l5-5 5 5" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 20h16" />
                      <path d="M12 4v12" />
                      <path d="M7 11l5 5 5-5" />
                    </svg>
                  )}
                </button>
                {resolvedLabelMode === 'responsive' && (
                  <span className="lg-dock-label" aria-hidden="true">
                    <span className="lg-dock-label-full">{autoHide ? '固定' : '贴边'}</span>
                    <span className="lg-dock-label-short">{autoHide ? '固定' : '贴边'}</span>
                  </span>
                )}
                {resolvedLabelMode === 'always' && <span className="lg-dock-lbl">{autoHide ? '固定' : '贴边'}</span>}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
});
