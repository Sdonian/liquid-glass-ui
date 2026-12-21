import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useLiquidGlass } from '../provider/LiquidGlassProvider';
import type { GlassAppItem } from './types';

export interface LaunchpadGroup {
  title: string;
  appIds: string[];
}

export interface LaunchpadProps {
  open: boolean;
  apps: GlassAppItem[];
  onSelect: (id: string) => void;
  onClose: () => void;
  /** 可选：自定义分组；若不传且 apps 中包含 group 字段则自动按 group 分组 */
  groups?: LaunchpadGroup[];
  /** 当前激活的应用 ID */
  activeId?: string | null;
  /** 已打开/运行中的应用 ID 列表 */
  openIds?: string[];
  /** 已固定到 Dock 的应用 ID 列表 */
  pinnedIds?: string[];
  /** 不允许取消固定/不显示星标的应用 ID 列表 */
  unpinnableIds?: string[];
  /** 固定/取消固定到 Dock 回调（传入后显示右上角星标） */
  onTogglePin?: (id: string) => void;
  /** 自定义星标图标 */
  renderPinIcon?: (pinned: boolean) => ReactNode;
  /** 搜索框占位文案 */
  placeholder?: string;
  /** 顶部操作提示文案 */
  hint?: string;
  /** 是否使用 Portal 渲染到 document.body（默认 true） */
  portal?: boolean;
}

export const Launchpad = memo(function Launchpad({
  open,
  apps,
  onSelect,
  onClose,
  groups: customGroups,
  activeId,
  openIds = [],
  pinnedIds = [],
  unpinnableIds = [],
  onTogglePin,
  renderPinIcon,
  placeholder = '筛选应用模块…',
  hint,
  portal = true,
}: LaunchpadProps) {
  const [q, setQ] = useState('');
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<'enter' | 'open' | 'leave'>('enter');
  const panelRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useFocusTrap(mounted, panelRef, { restore: false });

  const restoreFocus = useCallback(() => {
    const active = document.activeElement;
    if (active && active !== document.body && !panelRef.current?.contains(active)) return;
    prevFocusRef.current?.focus();
  }, []);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setMounted(true);
      setQ('');
      if (reducedMotion) {
        setPhase('open');
        return;
      }
      setPhase('enter');
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setPhase('open'));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
    if (!mounted) return;
    if (reducedMotion) {
      setMounted(false);
      restoreFocus();
      return;
    }
    setPhase('leave');
    const t = setTimeout(() => {
      setMounted(false);
      restoreFocus();
    }, 190);
    return () => clearTimeout(t);
  }, [open, mounted, reducedMotion, restoreFocus]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps]);
  const openSet = useMemo(() => new Set(openIds), [openIds]);
  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);
  const unpinnableSet = useMemo(() => new Set(unpinnableIds), [unpinnableIds]);

  const resolvedGroups = useMemo(() => {
    const k = q.trim().toLowerCase();
    const matches = (app: GlassAppItem, groupTitle?: string) => {
      if (!k) return true;
      return (
        app.label.toLowerCase().includes(k) ||
        app.id.toLowerCase().includes(k) ||
        (groupTitle ? groupTitle.toLowerCase().includes(k) : false)
      );
    };

    if (customGroups && customGroups.length > 0) {
      return customGroups
        .map((g) => ({
          title: g.title,
          items: g.appIds
            .map((id) => appMap.get(id))
            .filter((app): app is GlassAppItem => !!app && matches(app, g.title)),
        }))
        .filter((g) => g.items.length > 0);
    }

    const hasGroupField = apps.some((a) => !!a.group);
    if (hasGroupField) {
      const map = new Map<string, GlassAppItem[]>();
      for (const app of apps) {
        const title = app.group || '其他';
        if (!matches(app, title)) continue;
        const list = map.get(title) ?? [];
        list.push(app);
        map.set(title, list);
      }
      return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
    }

    const flat = apps.filter((a) => matches(a));
    return flat.length > 0 ? [{ title: '', items: flat }] : [];
  }, [apps, appMap, customGroups, q]);

  if (!mounted) return null;

  let cardIdx = 0;
  const resolvedHint = hint ?? (onTogglePin ? '点击应用打开 · 点右上角星标可固定到 Dock' : '点击应用打开 · 按 Esc 关闭');

  const { resolvedTheme } = useLiquidGlass();
  const content = (
    <div
      className={`lg-lp-mask is-${phase}`}
      data-lg-theme={resolvedTheme}
      role="dialog"
      aria-modal="true"
      aria-label="全部应用启动台"
      onClick={onClose}
    >
      <div ref={panelRef} className={`lg-lp-panel is-${phase}`} onClick={(e) => e.stopPropagation()}>
        <div className="lg-lp-head">
          <div className="lg-lp-search">
            <span className="lg-lp-search-ico" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              className="lg-lp-input"
              value={q}
              placeholder={placeholder}
              aria-label={placeholder}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button type="button" className="lg-lp-clr" aria-label="清空筛选" onClick={() => setQ('')}>
                ✕
              </button>
            )}
          </div>
          <span className="lg-lp-hint">{resolvedHint}</span>
          <button type="button" className="lg-lp-close" aria-label="关闭启动台" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="lg-lp-body lg-scroll">
          {resolvedGroups.length === 0 && (
            <div className="lg-lp-empty">没有匹配「{q}」的应用</div>
          )}
          {resolvedGroups.map((g) => (
            <section key={g.title || '__default__'} className="lg-lp-group">
              {g.title && <h3 className="lg-lp-gtitle">{g.title}</h3>}
              <div className="lg-lp-grid">
                {g.items.map((app) => {
                  const isPinned = pinnedSet.has(app.id);
                  const isOpen = openSet.has(app.id);
                  const isActive = activeId === app.id;
                  const delayMs = reducedMotion ? 0 : Math.min(cardIdx++ * 12, 180);
                  return (
                    <div
                      key={app.id}
                      className={`lg-lp-card${isActive ? ' active' : ''}${isOpen ? ' running' : ''}`}
                      style={{ '--d': `${delayMs}ms` } as CSSProperties}
                    >
                      {onTogglePin && !unpinnableSet.has(app.id) && (
                        <button
                          type="button"
                          className={`lg-lp-pin${isPinned ? ' pinned' : ''}`}
                          title={isPinned ? '从 Dock 取消固定' : '固定到 Dock'}
                          aria-label={isPinned ? `将「${app.label}」从 Dock 取消固定` : `将「${app.label}」固定到 Dock`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onTogglePin(app.id);
                          }}
                        >
                          {renderPinIcon ? renderPinIcon(isPinned) : (isPinned ? '★' : '☆')}
                        </button>
                      )}
                      <button
                        type="button"
                        className="lg-lp-tile"
                        onClick={() => {
                          onSelect(app.id);
                          onClose();
                        }}
                      >
                        <span className="lg-lp-ico" style={{ background: app.accent }}>
                          {app.icon}
                          {app.badge != null && (
                            <span className="lg-dock-bdg lg-dock-badge">{app.badge > 99 ? '99+' : app.badge}</span>
                          )}
                        </span>
                        <span className="lg-lp-name">{app.label}</span>
                        {isOpen && <span className="lg-lp-dot" aria-hidden="true" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );

  if (portal && typeof document !== 'undefined') {
    return createPortal(content, document.body);
  }
  return content;
});
