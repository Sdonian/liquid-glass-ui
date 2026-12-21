import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { GlassTopBar } from '../patterns/GlassTopBar';
import { Button } from '../primitives/Button';
import { toast } from '../primitives/Toast';
import { useLiquidGlass } from '../provider/LiquidGlassProvider';
import { Dock } from './Dock';
import { Launchpad } from './Launchpad';
import { MissionControl } from './MissionControl';
import { SnapAssistOverlay } from './SnapAssistOverlay';
import { SnapLayoutsBar } from './SnapLayoutsBar';
import { WindowFrame } from './WindowFrame';
import type {
  DockAutoHidePrefs,
  GlassAppItem,
  SnapAssistSession,
  SnapLayoutId,
  SnapPreviewZone,
  SnapState,
  WindowRect,
  WmState,
  WorkspaceMode,
} from './types';
import {
  SNAP_LAYOUTS,
  WM_NARROW_BREAKPOINT,
  applyLayoutPresetToAll,
  applyLayoutSlotToWindow,
  cascadeAllWindows,
  closeWindow,
  createInitialWmState,
  minimizeWindow,
  openOrFocusWindow,
  resolveSnapPreviewRect,
  snapWindow,
  toggleDockWindow,
  updateWindowRect,
} from './windowManager';

export interface DesktopShellProps {
  apps: GlassAppItem[];
  defaultAppId?: string;
  defaultMode?: WorkspaceMode;
  defaultDockAutoHide?: DockAutoHidePrefs;
  brand?: ReactNode;
  topbarCenter?: ReactNode;
  topbarExtra?: ReactNode;
  onActiveAppChange?: (id: string | null) => void;
  renderApp: (id: string) => ReactNode;
}

export function DesktopShell({
  apps,
  defaultAppId,
  defaultMode = 'windowed',
  defaultDockAutoHide = { fullscreen: false, windowed: true },
  brand,
  topbarCenter,
  topbarExtra,
  onActiveAppChange,
  renderApp,
}: DesktopShellProps) {
  const { resolvedTheme, toggleTheme } = useLiquidGlass();
  const initialId = defaultAppId ?? apps[0]?.id ?? '';
  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps]);

  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  useEffect(() => {
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => setVp({ w: window.innerWidth, h: window.innerHeight }), 80);
    };
    window.addEventListener('resize', onResize);
    return () => { window.clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, []);

  const canWindowMode = vp.w > WM_NARROW_BREAKPOINT;
  const [dockPrefs, setDockPrefs] = useState<DockAutoHidePrefs>(defaultDockAutoHide);
  const [wm, setWm] = useState<WmState>(() =>
    createInitialWmState(initialId, defaultMode, vp.w, vp.h, defaultMode === 'windowed' ? defaultDockAutoHide.windowed : defaultDockAutoHide.fullscreen),
  );
  const wmRef = useRef(wm);
  wmRef.current = wm;

  const windowedMode = canWindowMode && wm.mode === 'windowed';
  const dockAutoHide = windowedMode ? dockPrefs.windowed : dockPrefs.fullscreen;

  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [mcOpen, setMcOpen] = useState(false);
  const [layoutBarOpen, setLayoutBarOpen] = useState(false);
  const [dragTopBarOpen, setDragTopBarOpen] = useState(false);
  const [snapPreview, setSnapPreview] = useState<SnapPreviewZone>(null);
  const [snapAssist, setSnapAssist] = useState<SnapAssistSession | null>(null);

  useEffect(() => {
    onActiveAppChange?.(wm.activeId);
  }, [wm.activeId, onActiveAppChange]);

  /* Alt+方向键快速分屏快捷键 */
  useEffect(() => {
    if (!windowedMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || !wmRef.current.activeId) return;
      const id = wmRef.current.activeId;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setWm((s) => snapWindow(s, id, 'left', true)); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setWm((s) => snapWindow(s, id, 'right', true)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setWm((s) => snapWindow(s, id, 'maximized', true)); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setWm((s) => minimizeWindow(s, id)); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [windowedMode]);

  const toggleMode = useCallback(() => {
    if (!canWindowMode) return;
    setSnapAssist(null);
    setLayoutBarOpen(false);
    setMcOpen(false);
    setWm((prev) => ({
      ...prev,
      mode: prev.mode === 'windowed' ? 'fullscreen' : 'windowed',
    }));
  }, [canWindowMode]);

  const toggleDockAutoHide = useCallback(() => {
    const key = windowedMode ? 'windowed' : 'fullscreen';
    setDockPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }, [windowedMode]);

  const handleDockSelect = useCallback(
    (id: string) => {
      setSnapAssist(null);
      setWm((prev) =>
        windowedMode ? toggleDockWindow(prev, id, vp.w, vp.h, dockAutoHide) : openOrFocusWindow(prev, id, vp.w, vp.h, dockAutoHide),
      );
    },
    [windowedMode, vp.w, vp.h, dockAutoHide],
  );

  const handleFocus = useCallback(
    (id: string) => {
      setSnapAssist(null);
      setWm((prev) => openOrFocusWindow(prev, id, vp.w, vp.h, dockAutoHide));
    },
    [vp.w, vp.h, dockAutoHide],
  );

  const handleCloseWin = useCallback((id: string) => {
    setSnapAssist(null);
    setWm((prev) => closeWindow(prev, id));
  }, []);

  const handleMinimize = useCallback((id: string) => {
    setSnapAssist(null);
    setWm((prev) => minimizeWindow(prev, id));
  }, []);

  const handleSnap = useCallback((id: string, snap: SnapState, toggle = true) => {
    setSnapAssist(null);
    setWm((prev) => snapWindow(prev, id, snap, toggle));
  }, []);

  const handleCommitRect = useCallback(
    (id: string, rect: WindowRect, clearSnap = true) => {
      setWm((prev) => updateWindowRect(prev, id, rect, vp.w, vp.h, dockAutoHide, clearSnap));
    },
    [vp.w, vp.h, dockAutoHide],
  );

  const handleSnapSlot = useCallback(
    (id: string, layoutId: SnapLayoutId, slotIndex: number) => {
      setWm((prev) => applyLayoutSlotToWindow(prev, id, layoutId, slotIndex, vp.w, vp.h, dockAutoHide));
      setLayoutBarOpen(false);
      const def = SNAP_LAYOUTS.find((l) => l.id === layoutId);
      if (def && def.slots.length > 1) {
        const nextSlot = def.slots.findIndex((_, i) => i !== slotIndex);
        if (nextSlot >= 0) setSnapAssist({ layoutId, filled: { [slotIndex]: id }, activeSlot: nextSlot });
      }
    },
    [vp.w, vp.h, dockAutoHide],
  );

  const handleSnapAssistPick = useCallback(
    (slotIndex: number, id: string) => {
      if (!snapAssist) return;
      setWm((prev) => applyLayoutSlotToWindow(prev, id, snapAssist.layoutId, slotIndex, vp.w, vp.h, dockAutoHide));
      const def = SNAP_LAYOUTS.find((l) => l.id === snapAssist.layoutId);
      const filled = { ...snapAssist.filled, [slotIndex]: id };
      const nextEmpty = def ? def.slots.findIndex((_, i) => !filled[i]) : -1;
      if (nextEmpty >= 0) {
        setSnapAssist({ layoutId: snapAssist.layoutId, filled, activeSlot: nextEmpty });
      } else {
        setSnapAssist(null);
        toast.success(`已完成「${def?.label ?? '快速排版'}」布局`);
      }
    },
    [snapAssist, vp.w, vp.h, dockAutoHide],
  );

  const handleApplyAll = useCallback(
    (layoutId: SnapLayoutId) => {
      const { state, placed } = applyLayoutPresetToAll(wmRef.current, layoutId, vp.w, vp.h, dockAutoHide);
      setWm(state);
      setLayoutBarOpen(false);
      if (placed > 0) toast.success(`已一键排版 ${placed} 个窗口`);
    },
    [vp.w, vp.h, dockAutoHide],
  );

  const snapPreviewRect = snapPreview ? resolveSnapPreviewRect(snapPreview, vp.w, vp.h, dockAutoHide) : null;
  const activeFullscreenId = wm.activeId ?? wm.order[0] ?? initialId;

  return (
    <div className={`lg-root${dockAutoHide ? ' is-dock-autohide' : ''}`}>
      <div className="lg-wallpaper" aria-hidden="true" />

      <GlassTopBar
        position="fixed"
        left={brand ?? <strong>Liquid Glass</strong>}
        center={topbarCenter}
        right={
          <>
            {canWindowMode && (
              <Button size="sm" variant={windowedMode ? 'primary' : 'default'} onClick={toggleMode}>
                {windowedMode ? '多窗口模式' : '单页全屏'}
              </Button>
            )}
            {windowedMode && (
              <>
                <Button size="sm" onClick={() => { setMcOpen(false); setSnapAssist(null); setLayoutBarOpen((v) => !v); }}>
                  一键排版
                </Button>
                <Button size="sm" onClick={() => { setLayoutBarOpen(false); setSnapAssist(null); setMcOpen(true); }}>
                  调度中心 ({wm.order.length})
                </Button>
              </>
            )}
            <Button size="sm" onClick={toggleTheme} aria-label="切换明暗主题">
              {resolvedTheme === 'dark' ? '浅色' : '深色'}
            </Button>
            {topbarExtra}
          </>
        }
      />

      {windowedMode ? (
        <main className="lg-desktop-stage" aria-label="多窗口桌面">
          {snapPreviewRect && (
            <div
              className="lg-snap-preview"
              style={{ left: snapPreviewRect.x, top: snapPreviewRect.y, width: snapPreviewRect.w, height: snapPreviewRect.h }}
              aria-hidden="true"
            />
          )}
          {wm.order.map((id) => {
            const win = wm.windows[id];
            const app = appMap.get(id);
            if (!win || !app) return null;
            return (
              <WindowFrame
                key={id}
                win={win}
                app={app}
                active={wm.activeId === id}
                vw={vp.w}
                vh={vp.h}
                dockAutoHide={dockAutoHide}
                onFocus={handleFocus}
                onClose={handleCloseWin}
                onMinimize={handleMinimize}
                onSnap={handleSnap}
                onSnapLayoutSlot={handleSnapSlot}
                onCommitRect={handleCommitRect}
                onSnapPreview={setSnapPreview}
                onDragTopBar={setDragTopBarOpen}
              >
                {renderApp(id)}
              </WindowFrame>
            );
          })}
          <SnapLayoutsBar
            open={layoutBarOpen || dragTopBarOpen}
            dragMode={dragTopBarOpen}
            activeId={wm.activeId}
            highlightSlot={snapPreview}
            onSelectSlot={(layoutId, slotIndex) => {
              if (wm.activeId) handleSnapSlot(wm.activeId, layoutId, slotIndex);
            }}
            onApplyAll={handleApplyAll}
            onClose={() => setLayoutBarOpen(false)}
          />
          <SnapAssistOverlay
            session={snapAssist}
            wm={wm}
            apps={apps}
            vw={vp.w}
            vh={vp.h}
            dockAutoHide={dockAutoHide}
            onPickApp={handleSnapAssistPick}
            onSwitchSlot={(slotIdx) => setSnapAssist((p) => (p ? { ...p, activeSlot: slotIdx } : null))}
            onClose={() => setSnapAssist(null)}
          />
        </main>
      ) : (
        <main className="lg-fullscreen-main">{activeFullscreenId ? renderApp(activeFullscreenId) : null}</main>
      )}

      <Dock
        apps={apps}
        activeId={wm.activeId}
        windowedMode={windowedMode}
        wm={wm}
        autoHide={dockAutoHide}
        onSelect={handleDockSelect}
        onOpenLaunchpad={() => setLaunchpadOpen(true)}
        onToggleAutoHide={toggleDockAutoHide}
      />

      <MissionControl
        open={mcOpen}
        wm={wm}
        apps={apps}
        onFocus={handleFocus}
        onCloseWin={handleCloseWin}
        onCascade={() => setWm((prev) => cascadeAllWindows(prev, vp.w, vp.h, dockAutoHide))}
        onClose={() => setMcOpen(false)}
      />

      <Launchpad
        open={launchpadOpen}
        apps={apps}
        onSelect={handleFocus}
        onClose={() => setLaunchpadOpen(false)}
      />
    </div>
  );
}
