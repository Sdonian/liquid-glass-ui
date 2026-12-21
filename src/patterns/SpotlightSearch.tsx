import {
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

export interface SpotlightItem {
  id: string;
  label: string;
  description?: string;
  group?: string;
  icon?: ReactNode;
  accent?: string;
  badge?: string | number;
  shortcut?: string;
  keywords?: string[];
}

export interface SpotlightSearchProps {
  /** 候选项列表 */
  items: SpotlightItem[];
  /** 选中某一项后的回调 */
  onSelect: (item: SpotlightItem) => void;
  /** 输入框占位提示 */
  placeholder?: string;
  /** 全局唤起快捷键（例如 'K' 对应 Ctrl/⌘ + K），传 false 禁用 */
  shortcut?: string | false;
  /** 快捷键徽标自定义展示文案（如 'Ctrl F'） */
  shortcutLabel?: string;
  /** 受控搜索词 */
  value?: string;
  /** 搜索词变更回调 */
  onChange?: (value: string) => void;
  /** 面板展开/收起回调（可用于懒构建候选列表） */
  onOpenChange?: (open: boolean) => void;
  /** 外部输入框 ref（便于宿主绑定全局快捷键） */
  inputRef?: RefObject<HTMLInputElement | null>;
  /** 无匹配结果时的提示文案 */
  emptyText?: string;
  /** 最多展示的条目数（未输入关键词时为 defaultMaxResults，输入时为 maxResults） */
  maxResults?: number;
  defaultMaxResults?: number;
  /** 可选：启用 localStorage 搜索历史记录的键名 */
  historyStorageKey?: string;
  maxHistory?: number;
  /** 是否高亮匹配词 */
  highlightMatch?: boolean;
  /** 是否使用 Portal 渲染下拉浮层（避免被顶栏 overflow/层叠上下文裁剪） */
  portal?: boolean;
  /** 下拉面板底部提示栏 */
  footer?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

function loadHistory(key: string, max: number): string[] {
  try {
    const j = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(j) ? j.filter((x): x is string => typeof x === 'string').slice(0, max) : [];
  } catch {
    return [];
  }
}

function saveHistory(key: string, list: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch { /* ignore */ }
}

function highlightText(text: string, query: string): ReactNode {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

function onKeyActivate(run: () => void) {
  return (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      run();
    }
  };
}

export function SpotlightSearch({
  items,
  onSelect,
  placeholder = '搜索应用、功能或命令...',
  shortcut = 'K',
  shortcutLabel,
  value: controlledValue,
  onChange,
  onOpenChange,
  inputRef: externalInputRef,
  emptyText = '未找到匹配项',
  maxResults = 40,
  defaultMaxResults,
  historyStorageKey,
  maxHistory = 8,
  highlightMatch = true,
  portal = false,
  footer,
  ariaLabel,
  className,
}: SpotlightSearchProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const innerInputRef = useRef<HTMLInputElement | null>(null);
  const resolvedInputRef = externalInputRef ?? innerInputRef;

  const [innerValue, setInnerValue] = useState('');
  const [open, setOpenState] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [popPos, setPopPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const [hist, setHist] = useState<string[]>(() =>
    historyStorageKey ? loadHistory(historyStorageKey, maxHistory) : [],
  );

  const setOpen = useCallback(
    (next: boolean) => {
      setOpenState(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  const setHistory = useCallback(
    (next: string[]) => {
      setHist(next);
      if (historyStorageKey) saveHistory(historyStorageKey, next);
    },
    [historyStorageKey],
  );

  const remember = useCallback(
    (term: string) => {
      if (!historyStorageKey || !term) return;
      setHistory([term, ...hist.filter((h) => h !== term)].slice(0, maxHistory));
    },
    [historyStorageKey, hist, maxHistory, setHistory],
  );

  const query = controlledValue ?? innerValue;
  const deferredQuery = useDeferredValue(query);

  const setQuery = useCallback(
    (next: string) => {
      if (controlledValue === undefined) setInnerValue(next);
      onChange?.(next);
    },
    [controlledValue, onChange],
  );

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) {
      return items.slice(0, defaultMaxResults ?? maxResults);
    }
    const primaryHits: SpotlightItem[] = [];
    const keywordHits: SpotlightItem[] = [];
    for (const item of items) {
      const primary = `${item.label} ${item.description ?? ''} ${item.group ?? ''}`.toLowerCase();
      if (primary.includes(q)) {
        primaryHits.push(item);
      } else if ((item.keywords ?? []).join(' ').toLowerCase().includes(q)) {
        keywordHits.push(item);
      }
    }
    return [...primaryHits, ...keywordHits].slice(0, maxResults);
  }, [items, deferredQuery, maxResults, defaultMaxResults]);

  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ item: SpotlightItem; index: number }>>();
    filtered.forEach((item, index) => {
      const key = item.group ?? '';
      const arr = map.get(key) ?? [];
      arr.push({ item, index });
      map.set(key, arr);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open || !portal) return;
    const syncPos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const w = Math.min(560, Math.max(rect.width, window.innerWidth - 32));
      const left = Math.max(16, Math.min(rect.left + rect.width / 2 - w / 2, window.innerWidth - w - 16));
      setPopPos({ top: Math.round(rect.bottom + 10), left: Math.round(left), width: Math.round(w) });
    };
    syncPos();
    window.addEventListener('resize', syncPos);
    return () => window.removeEventListener('resize', syncPos);
  }, [open, portal]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector('.lg-spot-item.is-active, .lg-spot-item.on')?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, filtered, open]);

  /* 全局 Ctrl/Cmd + shortcut 聚焦唤起 */
  useEffect(() => {
    if (!shortcut) return;
    const keyLower = shortcut.toLowerCase();
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === keyLower) {
        e.preventDefault();
        resolvedInputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcut, resolvedInputRef, setOpen]);

  /* 点击外部关闭 */
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !popRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, setOpen]);

  const commitSelect = useCallback(
    (item: SpotlightItem) => {
      remember(query.trim());
      onSelect(item);
      setOpen(false);
      setQuery('');
      resolvedInputRef.current?.blur();
    },
    [onSelect, query, remember, resolvedInputRef, setOpen, setQuery],
  );

  const trimmedDeferred = deferredQuery.trim();

  const popover = open && (!portal || popPos) ? (
    <div
      ref={popRef}
      className="lg-spot-pop"
      role="dialog"
      aria-label="全局搜索结果"
      style={portal && popPos ? { position: 'fixed', top: popPos.top, left: popPos.left, width: popPos.width } : undefined}
    >
      {historyStorageKey && !query && hist.length > 0 && (
        <div className="cp-hist lg-spot-hist" aria-label="搜索历史">
          {hist.map((h) => (
            <span className="cp-hchip" key={h}>
              <span
                className="cp-ht"
                role="button"
                tabIndex={0}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setQuery(h);
                  resolvedInputRef.current?.focus();
                }}
                onKeyDown={onKeyActivate(() => {
                  setQuery(h);
                  resolvedInputRef.current?.focus();
                })}
              >
                {h}
              </span>
              <i
                className="cp-hx"
                role="button"
                tabIndex={0}
                aria-label={`移除历史「${h}」`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setHistory(hist.filter((x) => x !== h))}
                onKeyDown={onKeyActivate(() => setHistory(hist.filter((x) => x !== h)))}
              >
                ✕
              </i>
            </span>
          ))}
          <span
            className="cp-hclear"
            role="button"
            tabIndex={0}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setHistory([])}
            onKeyDown={onKeyActivate(() => setHistory([]))}
          >
            清空
          </span>
        </div>
      )}

      <div id={listboxId} ref={listRef} role="listbox" aria-label="搜索结果" className="lg-spot-list lg-scroll">
        {filtered.length === 0 ? (
          <div className="lg-spot-empty cp-empty">{query ? `没有匹配「${query}」的结果` : emptyText}</div>
        ) : (
          grouped.map(([group, entries]) => (
            <div key={group || '__default'} className="lg-spot-group">
              {group && <div className="lg-spot-group-title cp-group">{group}</div>}
              {entries.map(({ item, index }) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    id={`${listboxId}-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`lg-spot-item cp-item${isActive ? ' is-active on' : ''}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commitSelect(item)}
                  >
                    {item.icon !== undefined && (
                      <span
                        className="lg-spot-ico cp-ico"
                        style={item.accent ? { background: item.accent, color: '#ffffff' } : undefined}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="lg-spot-text">
                      <span className="lg-spot-label cp-title">
                        {highlightMatch ? highlightText(item.label, trimmedDeferred) : item.label}
                      </span>
                      {item.description && (
                        <span className="lg-spot-desc cp-sub">
                          {highlightMatch ? highlightText(item.description, trimmedDeferred) : item.description}
                        </span>
                      )}
                    </span>
                    {item.badge !== undefined && <span className="lg-spot-badge">{item.badge}</span>}
                    {item.shortcut ? <kbd className="lg-spot-kbd">{item.shortcut}</kbd> : <span className="cp-go">↵</span>}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      {footer && <div className="cp-foot lg-spot-foot">{footer}</div>}
    </div>
  ) : null;

  return (
    <div ref={rootRef} className={`lg-spot lg-spot-wrap${open ? ' open' : ''}${className ? ` ${className}` : ''}`}>
      <div className={`lg-spot-bar${open ? ' is-open' : ''}`}>
        <svg className="lg-spot-search-ico lg-spot-ico" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          ref={resolvedInputRef}
          type="text"
          role="combobox"
          aria-label={ariaLabel ?? placeholder}
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={open && filtered[activeIndex] ? `${listboxId}-${filtered[activeIndex].id}` : undefined}
          className="lg-spot-input"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
            } else if (e.key === 'Enter' && open && filtered[activeIndex]) {
              e.preventDefault();
              commitSelect(filtered[activeIndex]);
            } else if (e.key === 'Escape') {
              e.preventDefault();
              setOpen(false);
              resolvedInputRef.current?.blur();
            }
          }}
        />
        {query ? (
          <button
            type="button"
            className="lg-spot-clear"
            aria-label="清空搜索"
            onClick={() => {
              setQuery('');
              resolvedInputRef.current?.focus();
            }}
          >
            ✕
          </button>
        ) : (
          (shortcutLabel || shortcut) && (
            <kbd className="lg-spot-kbd" aria-hidden="true">
              {shortcutLabel ?? `⌘${String(shortcut).toUpperCase()}`}
            </kbd>
          )
        )}
      </div>

      {popover && (portal && typeof document !== 'undefined' ? createPortal(popover, document.body) : popover)}
    </div>
  );
}
