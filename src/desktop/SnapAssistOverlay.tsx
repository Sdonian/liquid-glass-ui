import { memo, useEffect, useMemo, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { GlassAppItem, SnapAssistSession, WmState } from './types';
import { SNAP_LAYOUTS, resolveLayoutSlotRect } from './windowManager';

export interface SnapAssistOverlayProps {
  session: SnapAssistSession | null;
  wm: WmState;
  apps: GlassAppItem[];
  vw: number;
  vh: number;
  dockAutoHide?: boolean;
  /** 可选：已固定应用 ID 列表，用于在“打开其他模块”区域优先展示 */
  pinnedIds?: string[];
  onPickApp: (slotIndex: number, id: string) => void;
  onSwitchSlot: (slotIndex: number) => void;
  onClose: () => void;
}

export const SnapAssistOverlay = memo(function SnapAssistOverlay({
  session,
  wm,
  apps,
  vw,
  vh,
  dockAutoHide = false,
  pinnedIds = [],
  onPickApp,
  onSwitchSlot,
  onClose,
}: SnapAssistOverlayProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(!!session, rootRef);

  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [session, onClose]);

  useEffect(() => {
    if (!session) return;
    const id = window.requestAnimationFrame(() => {
      activeRef.current?.querySelector<HTMLButtonElement>('.lg-sa-card, .lg-sa-chip, .lg-sa-close')?.focus({
        preventScroll: true,
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [session?.layoutId, session?.activeSlot]);

  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps]);
  const placedSet = useMemo(() => new Set(session ? Object.values(session.filled) : []), [session]);

  const openCandidates = useMemo(() => {
    if (!session) return [];
    return wm.order
      .filter((id) => !!wm.windows[id] && !placedSet.has(id))
      .sort((a, b) => (wm.windows[b]?.z ?? 0) - (wm.windows[a]?.z ?? 0));
  }, [session, wm, placedSet]);

  const extraApps = useMemo(() => {
    if (!session) return [];
    const openedSet = new Set(wm.order);
    const list: GlassAppItem[] = [];
    const seen = new Set<string>();
    for (const id of pinnedIds) {
      const app = appMap.get(id);
      if (app && !openedSet.has(id) && !placedSet.has(id) && !seen.has(id)) {
        list.push(app);
        seen.add(id);
      }
    }
    for (const app of apps) {
      if (list.length >= 10) break;
      if (!openedSet.has(app.id) && !placedSet.has(app.id) && !seen.has(app.id)) {
        list.push(app);
        seen.add(app.id);
      }
    }
    return list;
  }, [session, wm.order, pinnedIds, appMap, apps, placedSet]);

  if (!session) return null;
  const def = SNAP_LAYOUTS.find((l) => l.id === session.layoutId);
  if (!def) return null;

  const remaining = def.slots.reduce((acc, _, i) => acc + (session.filled[i] ? 0 : 1), 0);

  return (
    <div ref={rootRef} className="lg-sa-root" role="dialog" aria-modal="true" aria-label={`快速排版选窗：${def.label}`}>
      <span className="lg-sr-only sr-only" aria-live="polite">
        正在为「{def.label}」第 {session.activeSlot + 1} 格选择窗口，剩余 {remaining} 个空区域，按 Esc 结束
      </span>
      {def.slots.map((_, slotIdx) => {
        if (session.filled[slotIdx]) return null;
        const rect = resolveLayoutSlotRect(session.layoutId, slotIdx, vw, vh, dockAutoHide);
        const isCurrent = slotIdx === session.activeSlot;

        if (!isCurrent) {
          return (
            <button
              key={slotIdx}
              type="button"
              className="lg-sa-panel is-waiting"
              style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
              aria-label={`切换到「${def.label}」第 ${slotIdx + 1} 格选择窗口`}
              onClick={() => onSwitchSlot(slotIdx)}
            >
              <span className="lg-sa-wait-badge">第 {slotIdx + 1} 格</span>
              <span className="lg-sa-wait-hint">点击选择放入此区域的窗口</span>
            </button>
          );
        }

        return (
          <div
            key={slotIdx}
            ref={activeRef}
            className="lg-sa-panel is-active"
            role="region"
            aria-label={`为「${def.label}」第 ${slotIdx + 1} 格选择窗口`}
            style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
          >
            <div className="lg-sa-head">
              <div className="lg-sa-head-txt">
                <span className="lg-sa-title">选择放入第 {slotIdx + 1} 格的窗口</span>
                <span className="lg-sa-sub">{def.label} · 点选卡片即刻入格</span>
              </div>
              <button
                type="button"
                className="lg-sa-close"
                aria-label="结束选窗排版"
                onClick={onClose}
              >
                完成 (Esc)
              </button>
            </div>

            <div className="lg-sa-body lg-scroll">
              {openCandidates.length > 0 ? (
                <div className="lg-sa-grid">
                  {openCandidates.map((id) => {
                    const app = appMap.get(id);
                    const win = wm.windows[id];
                    if (!app || !win) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`lg-sa-card${win.minimized ? ' is-min' : ''}`}
                        onClick={() => onPickApp(slotIdx, id)}
                      >
                        <div className="lg-sa-card-top">
                          <span className="lg-sa-ico" style={{ background: app.accent }} aria-hidden="true">
                            {app.icon}
                          </span>
                          <span className="lg-sa-name">{app.label}</span>
                          {app.badge != null && (
                            <span className="lg-sa-cnt">{app.badge > 99 ? '99+' : app.badge}</span>
                          )}
                        </div>
                        <div className="lg-sa-thumb" aria-hidden="true">
                          <span className="lg-sa-thumb-bar" style={{ background: app.accent }} />
                          <span className="lg-sa-thumb-line w1" />
                          <span className="lg-sa-thumb-line w2" />
                          <span className="lg-sa-thumb-tag">{win.minimized ? '已最小化' : '运行中'}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="lg-sa-empty">已打开窗口均已入格，可从下方打开新模块放入此格：</div>
              )}

              {extraApps.length > 0 && (
                <div className="lg-sa-extra">
                  <div className="lg-sa-extra-title">打开其他模块放入此格</div>
                  <div className="lg-sa-extra-chips">
                    {extraApps.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        className="lg-sa-chip"
                        onClick={() => onPickApp(slotIdx, app.id)}
                      >
                        <span className="lg-sa-chip-ico" style={{ background: app.accent }} aria-hidden="true">
                          {app.icon}
                        </span>
                        <span>{app.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});
