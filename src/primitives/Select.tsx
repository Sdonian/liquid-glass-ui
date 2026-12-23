import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from './icons';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  /** 可选：用于 searchable 本地搜索的纯文本关键字（默认读取 label 字符串或 value） */
  searchText?: string;
}

export interface SelectProps<T extends string | number = string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** 多选模式：开启后使用 values / onValuesChange（与单选 value/onChange 向后兼容） */
  multiple?: boolean;
  values?: T[];
  onValuesChange?: (values: T[]) => void;
  /** 开启本地搜索过滤 */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 显示一键清空按钮 */
  clearable?: boolean;
  onClear?: () => void;
  /** 加载态 */
  loading?: boolean;
  placeholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  menuClassName?: string;
  style?: CSSProperties;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

interface MenuPosition {
  top: number;
  left: number;
  minWidth: number;
  maxHeight: number;
  openUp: boolean;
}

function resolvePortalTheme(el: HTMLElement | null): 'light' | 'dark' | undefined {
  const themed = el?.closest<HTMLElement>('[data-lg-theme]');
  if (themed?.dataset.lgTheme === 'dark' || themed?.dataset.lgTheme === 'light') {
    return themed.dataset.lgTheme;
  }
  if (typeof document !== 'undefined') {
    const rootTheme = document.documentElement.dataset.lgTheme || document.documentElement.dataset.theme;
    if (rootTheme === 'dark' || rootTheme === 'light') return rootTheme;
  }
  return undefined;
}

function findNextEnabled<T extends string | number>(
  options: SelectOption<T>[],
  start: number,
  step: 1 | -1,
): number {
  const len = options.length;
  if (len === 0) return -1;
  for (let i = 0; i < len; i += 1) {
    const idx = (start + step * i + len) % len;
    if (!options[idx]?.disabled) return idx;
  }
  return -1;
}

function getSearchText<T extends string | number>(opt: SelectOption<T>): string {
  if (opt.searchText) return opt.searchText;
  if (typeof opt.label === 'string' || typeof opt.label === 'number') return String(opt.label);
  return String(opt.value);
}

/**
 * 液态玻璃下拉选择器：替代原生 `<select>` 的系统白底直角弹层，
 * 提供毛玻璃胶囊触发器 + Portal 磨砂圆角选项浮层 + 完整键盘与无障碍支持。
 * 增强支持：multiple 多选标签、searchable 本地过滤、clearable 一键清空、loading 加载态。
 */
export function Select<T extends string | number = string>({
  value,
  options,
  onChange,
  multiple = false,
  values = [],
  onValuesChange,
  searchable = false,
  searchPlaceholder = '搜索选项...',
  clearable = false,
  onClear,
  loading = false,
  placeholder = '请选择',
  disabled = false,
  size = 'md',
  className,
  menuClassName,
  style,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const [portalTheme, setPortalTheme] = useState<'light' | 'dark' | undefined>(undefined);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const filteredOptions = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter((opt) => getSearchText(opt).toLowerCase().includes(q));
  }, [options, searchable, query]);

  const selectedIdx = filteredOptions.findIndex((o) => o.value === value);
  const selectedOption = options.find((o) => o.value === value);
  const selectedValues = multiple ? values : [];
  const hasValue = multiple ? selectedValues.length > 0 : selectedOption !== undefined && String(value) !== '';

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const margin = 8;
    const minWidth = Math.max(Math.round(rect.width), 140);
    const estHeight = Math.min(filteredOptions.length * 36 + (searchable ? 52 : 12), 280);
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUp = spaceBelow < estHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(300, (openUp ? spaceAbove : spaceBelow) - gap));
    const maxLeft = Math.max(margin, window.innerWidth - minWidth - margin);
    const left = Math.max(margin, Math.min(rect.left, maxLeft));
    const top = openUp ? rect.top - gap : rect.bottom + gap;
    setPos({ top, left, minWidth, maxHeight, openUp });
  }, [filteredOptions.length, searchable]);

  const openMenu = useCallback(
    (initialIdx?: number) => {
      if (disabled) return;
      setPortalTheme(resolvePortalTheme(triggerRef.current));
      setQuery('');
      updatePosition();
      const targetIdx =
        initialIdx !== undefined
          ? initialIdx
          : !multiple && selectedIdx >= 0 && !filteredOptions[selectedIdx]?.disabled
            ? selectedIdx
            : findNextEnabled(filteredOptions, 0, 1);
      setActiveIdx(targetIdx);
      setOpen(true);
    },
    [disabled, filteredOptions, multiple, selectedIdx, updatePosition],
  );

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setQuery('');
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const commitIdx = useCallback(
    (idx: number) => {
      const opt = filteredOptions[idx];
      if (!opt || opt.disabled) return;
      if (multiple) {
        const exists = selectedValues.includes(opt.value);
        const next = exists
          ? selectedValues.filter((v) => v !== opt.value)
          : [...selectedValues, opt.value];
        onValuesChange?.(next);
        return;
      }
      onChange(opt.value);
      closeMenu(true);
    },
    [closeMenu, filteredOptions, multiple, onChange, onValuesChange, selectedValues],
  );

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open, searchable]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      closeMenu(false);
    };
    const handleReposition = () => updatePosition();
    document.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, closeMenu, updatePosition]);

  useEffect(() => {
    if (!open || activeIdx < 0) return;
    const node = menuRef.current?.querySelector<HTMLElement>(`[data-lg-opt-idx="${activeIdx}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIdx]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        openMenu(findNextEnabled(filteredOptions, filteredOptions.length - 1, -1));
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIdx((cur) => findNextEnabled(filteredOptions, cur < 0 ? 0 : cur + 1, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIdx((cur) => findNextEnabled(filteredOptions, cur < 0 ? filteredOptions.length - 1 : cur - 1, -1));
        break;
      case 'Home':
        e.preventDefault();
        setActiveIdx(findNextEnabled(filteredOptions, 0, 1));
        break;
      case 'End':
        e.preventDefault();
        setActiveIdx(findNextEnabled(filteredOptions, filteredOptions.length - 1, -1));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (activeIdx >= 0) commitIdx(activeIdx);
        else closeMenu(true);
        break;
      case 'Escape':
        e.preventDefault();
        closeMenu(true);
        break;
      case 'Tab':
        closeMenu(false);
        break;
      default:
        break;
    }
  };

  const menuStyle: CSSProperties | undefined = pos
    ? {
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        minWidth: pos.minWidth,
        maxHeight: pos.maxHeight,
        transform: pos.openUp ? 'translateY(-100%)' : undefined,
      }
    : undefined;

  const handleClearClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (multiple) onValuesChange?.([]);
    else onChange('' as T);
    onClear?.();
  };

  const triggerLabel = multiple
    ? selectedValues.length > 0
      ? selectedValues
          .map((v) => options.find((o) => o.value === v)?.label ?? String(v))
      : null
    : selectedOption
      ? selectedOption.label
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open && activeIdx >= 0 ? `${listboxId}-opt-${activeIdx}` : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className={cx('lg-select', `is-${size}`, open && 'is-open', className)}
        style={style}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span className={cx('lg-select-val', !hasValue && 'is-placeholder', multiple && 'is-multi')}>
          {multiple && Array.isArray(triggerLabel) ? (
            triggerLabel.map((lbl, idx) => (
              <span key={String(selectedValues[idx])} className="lg-select-chip">
                {lbl}
              </span>
            ))
          ) : (
            triggerLabel ?? placeholder
          )}
        </span>

        {loading && <span className="lg-spinner-ring is-sm" aria-label="加载中" />}

        {clearable && hasValue && !disabled && !loading && (
          <span
            role="button"
            tabIndex={0}
            className="lg-select-clear"
            aria-label="清空选择"
            onClick={handleClearClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                if (multiple) onValuesChange?.([]);
                else onChange('' as T);
                onClear?.();
              }
            }}
          >
            <IconClose size={12} />
          </span>
        )}

        <svg
          className="lg-select-chevron"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open &&
        pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            aria-label={ariaLabel}
            data-lg-theme={portalTheme}
            className={cx('lg-select-pop', pos.openUp && 'is-up', menuClassName)}
            style={menuStyle}
          >
            {searchable && (
              <div className="lg-select-search-wrap">
                <input
                  ref={searchRef}
                  type="search"
                  className="lg-select-search"
                  value={query}
                  placeholder={searchPlaceholder}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      closeMenu(true);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveIdx((cur) => findNextEnabled(filteredOptions, cur < 0 ? 0 : cur + 1, 1));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveIdx((cur) => findNextEnabled(filteredOptions, cur < 0 ? filteredOptions.length - 1 : cur - 1, -1));
                    } else if (e.key === 'Enter' && activeIdx >= 0) {
                      e.preventDefault();
                      commitIdx(activeIdx);
                    }
                  }}
                />
              </div>
            )}
            {filteredOptions.length === 0 ? (
              <div className="lg-select-empty">{loading ? '加载中...' : '无匹配项'}</div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = multiple ? selectedValues.includes(opt.value) : opt.value === value;
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={String(opt.value)}
                    id={`${listboxId}-opt-${idx}`}
                    type="button"
                    role="option"
                    data-lg-opt-idx={idx}
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || undefined}
                    disabled={opt.disabled}
                    className={cx(
                      'lg-select-opt',
                      isSelected && 'is-selected',
                      isActive && 'is-active',
                      opt.disabled && 'is-disabled',
                    )}
                    onMouseEnter={() => {
                      if (!opt.disabled) setActiveIdx(idx);
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                    onClick={() => commitIdx(idx)}
                  >
                    <span className="lg-select-opt-label">{opt.label}</span>
                    {isSelected && (
                      <svg
                        className="lg-select-check"
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 8.5l3 3 6-6.5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                );
              })
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
