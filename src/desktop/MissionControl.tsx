import { memo, useEffect, useMemo, useRef, type MouseEvent as ReactMouseEvent } from 'react';
import type { GlassAppItem, SnapState, WmState } from './types';
import { getWorkArea, resolveWindowBounds } from './windowManager';

function statusText(minimized: boolean, active: boolean, snap: SnapState, hibernated: boolean): string {
  if (hibernated) return '已休眠 · 点击恢复';
  if (minimized) return '已最小化';
  if (snap === 'maximized') return active ? '前台 · 最大化' : '最大化';
  if (snap === 'left') return active ? '前台 · 左半屏' : '左半屏';
  if (snap === 'right') return active ? '前台 · 右半屏' : '右半屏';
  return active ? '前台置顶' : '运行中';
}

export interface MissionControlProps {
  open: boolean;
  wm: WmState;
  apps: GlassAppItem[];
  onFocus: (id: string) => void;
  onCloseWin: (id: string) => void;
  onCascade: () => void;
  onClose: () => void;
  /** 可选：视口宽度/高度（用于渲染窗口空间位置缩略预览） */
  vw?: number;
  vh?: number;
  dockAutoHide?: boolean;
  /** 可选：左/右半屏快速贴靠 */
  onSnapWin?: (id: string, snap: SnapState) => void;
  /** 可选：自动平铺全部窗口 */
  onTileAll?: () => void;
  /** 可选：全部最小化 */
  onMinimizeAll?: () => void;
  /** 可选：切回单应用全屏 */
  onSwitchFullscreen?: () => void;
  /** 可选：空状态时打开启动台 */
  onOpenLaunchpad?: () => void;
  /** 可选：空状态快捷打开的默认应用 ID 与文案 */
  defaultAppId?: string;
  defaultAppLabel?: string;
  /** 可选：动态窗口上限与系统负载说明（如「动态上限 8 · 负载正常」） */
  budgetNote?: string;
  /** 可选：已自动休眠（卸载视图以省内存）的窗口 ID 集合 */
  hibernatedIds?: ReadonlySet<string>;
}

export const MissionControl = memo(function MissionControl({
  open,
  wm,
  apps,
  onFocus,
  onCloseWin,
  onCascade,
  onClose,
  vw,
  vh,
  dockAutoHide = false,
  onSnapWin,
  onTileAll,
  onMinimizeAll,
  onSwitchFullscreen,
  onOpenLaunchpad,
  defaultAppId,
  defaultAppLabel = '打开总览窗口',
  budgetNote,
  hibernatedIds,
}: MissionControlProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  /* Safari 等尚不支持 closedby="any" 的浏览器回退：点击 backdrop 区域时关闭 */
  const handleDialogClick = (e: ReactMouseEvent<HTMLDialogElement>) => {
    const el = dialogRef.current;
    if (!el || 'closedBy' in HTMLDialogElement.prototype || e.target !== el) return;
    const rect = el.getBoundingClientRect();
    const isInside =
      rect.top <= e.clientY &&
      e.clientY <= rect.top + rect.height &&
      rect.left <= e.clientX &&
      e.clientX <= rect.left + rect.width;
    if (!isInside) el.close();
  };

  const ids = wm.order.filter((id) => !!wm.windows[id]);
  const visibleCount = ids.filter((id) => !wm.windows[id].minimized).length;
  const minimizedCount = ids.length - visibleCount;

  const resolvedVw = vw ?? (typeof window !== 'undefined' ? window.innerWidth : 1440);
  const resolvedVh = vh ?? (typeof window !== 'undefined' ? window.innerHeight : 900);
  const area = getWorkArea(resolvedVw, resolvedVh, dockAutoHide);

  return (
    <dialog
      ref={dialogRef}
      className="lg-mc-dialog"
      aria-labelledby="lg-mc-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={handleDialogClick}
    >
      <div className="lg-mc-head">
        <div className="lg-mc-head-left">
          <h2 id="lg-mc-title" className="lg-mc-title">多任务调度中心</h2>
          <span className="lg-mc-sub">
            已开 {ids.length} 个窗口
            {hibernatedIds && hibernatedIds.size > 0 ? ` · ${hibernatedIds.size} 个已休眠` : ''}
            {minimizedCount > (hibernatedIds?.size ?? 0) ? ` · ${minimizedCount - (hibernatedIds?.size ?? 0)} 个已最小化` : ''}
            {budgetNote ? ` · ${budgetNote}` : ''}
          </span>
        </div>

        <div className="lg-mc-tools">
          {onTileAll && (
            <button
              type="button"
              className="lg-mc-tool"
              disabled={ids.length === 0}
              onClick={() => { onTileAll(); onClose(); }}
            >
              自动平铺
            </button>
          )}
          <button
            type="button"
            className="lg-mc-tool"
            disabled={ids.length === 0}
            onClick={() => { onCascade(); onClose(); }}
          >
            层叠整理
          </button>
          {onMinimizeAll && (
            <button
              type="button"
              className="lg-mc-tool"
              disabled={visibleCount === 0}
              onClick={() => { onMinimizeAll(); onClose(); }}
            >
              全部最小化
            </button>
          )}
          {onSwitchFullscreen && (
            <button
              type="button"
              className="lg-mc-tool is-accent"
              onClick={() => { onSwitchFullscreen(); onClose(); }}
            >
              切回单应用全屏
            </button>
          )}
          <button
            type="button"
            className="lg-lp-close"
            aria-label="关闭调度中心"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
      </div>

      <div className="lg-mc-body lg-scroll">
        {ids.length === 0 ? (
          <div className="lg-mc-empty">
            <p>当前桌面没有打开的窗口</p>
            <div className="lg-mc-empty-acts">
              {onOpenLaunchpad && (
                <button
                  type="button"
                  className="lg-mc-tool is-accent"
                  onClick={() => { onClose(); onOpenLaunchpad(); }}
                >
                  打开全部应用启动台
                </button>
              )}
              {defaultAppId && (
                <button
                  type="button"
                  className="lg-mc-tool"
                  onClick={() => { onFocus(defaultAppId); onClose(); }}
                >
                  {defaultAppLabel}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="lg-mc-grid">
            {ids.map((id) => {
              const win = wm.windows[id];
              const app = appMap.get(id);
              if (!app || !win) return null;
              const isActive = wm.activeId === id && !win.minimized;
              const bounds = resolveWindowBounds(win, resolvedVw, resolvedVh, dockAutoHide);
              const px = Math.max(0, Math.min(82, ((bounds.x - area.left) / Math.max(1, area.width)) * 100));
              const py = Math.max(0, Math.min(78, ((bounds.y - area.top) / Math.max(1, area.height)) * 100));
              const pw = Math.max(16, Math.min(100 - px, (bounds.w / Math.max(1, area.width)) * 100));
              const ph = Math.max(18, Math.min(100 - py, (bounds.h / Math.max(1, area.height)) * 100));

              return (
                <div
                  key={id}
                  className={`lg-mc-card${isActive ? ' is-active' : ''}${win.minimized ? ' is-min' : ''}`}
                >
                  <button
                    type="button"
                    className="lg-mc-card-main"
                    onClick={() => { onFocus(id); onClose(); }}
                  >
                    <div className="lg-mc-card-top">
                      <span className="lg-mc-ico" style={{ background: app.accent }}>
                        {app.icon}
                      </span>
                      <div className="lg-mc-meta">
                        <span className="lg-mc-name">
                          {app.label}
                          {app.badge != null && (
                            <em className="lg-mc-cnt">{app.badge > 99 ? '99+' : app.badge}</em>
                          )}
                        </span>
                        <span className="lg-mc-state">{statusText(win.minimized, isActive, win.snap, !!hibernatedIds?.has(id))}</span>
                      </div>
                    </div>

                    <div className="lg-mc-preview" aria-hidden="true">
                      <div
                        className={`lg-mc-preview-win${win.minimized ? ' is-min' : ''}`}
                        style={
                          win.minimized
                            ? { left: '34%', top: '68%', width: '32%', height: '22%' }
                            : { left: `${px}%`, top: `${py}%`, width: `${pw}%`, height: `${ph}%` }
                        }
                      >
                        <span className="lg-mc-preview-bar" style={{ background: app.accent }} />
                      </div>
                    </div>
                  </button>

                  <div className="lg-mc-card-foot">
                    {onSnapWin && (
                      <>
                        <button
                          type="button"
                          className={`lg-mc-mini${win.snap === 'left' && !win.minimized ? ' on' : ''}`}
                          title="贴靠左半屏"
                          onClick={() => { onSnapWin(id, 'left'); onClose(); }}
                        >
                          左半屏
                        </button>
                        <button
                          type="button"
                          className={`lg-mc-mini${win.snap === 'right' && !win.minimized ? ' on' : ''}`}
                          title="贴靠右半屏"
                          onClick={() => { onSnapWin(id, 'right'); onClose(); }}
                        >
                          右半屏
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="lg-mc-mini is-danger"
                      aria-label={`关闭「${app.label}」窗口`}
                      title="关闭窗口"
                      onClick={() => onCloseWin(id)}
                    >
                      关闭
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </dialog>
  );
});
