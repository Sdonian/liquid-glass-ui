import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps<T extends string | number = string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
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

/**
 * 液态玻璃下拉选择器：替代原生 `<select>` 的系统白底直角弹层，
 * 提供毛玻璃胶囊触发器 + Portal 磨砂圆角选项浮层 + 完整键盘与无障碍支持。
 */
export function Select<T extends string | number = string>({
  value,
  options,
  onChange,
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
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const [portalTheme, setPortalTheme] = useState<'light' | 'dark' | undefined>(undefined);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedIdx = options.findIndex((o) => o.value === value);
  const selectedOption = selectedIdx >= 0 ? options[selectedIdx] : undefined;

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const margin = 8;
    const minWidth = Math.max(Math.round(rect.width), 124);
    const estHeight = Math.min(options.length * 36 + 12, 260);
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUp = spaceBelow < estHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(280, (openUp ? spaceAbove : spaceBelow) - gap));
    const maxLeft = Math.max(margin, window.innerWidth - minWidth - margin);
    const left = Math.max(margin, Math.min(rect.left, maxLeft));
    const top = openUp ? rect.top - gap : rect.bottom + gap;
    setPos({ top, left, minWidth, maxHeight, openUp });
  }, [options.length]);

  const openMenu = useCallback(
    (initialIdx?: number) => {
      if (disabled) return;
      setPortalTheme(resolvePortalTheme(triggerRef.current));
      updatePosition();
      const targetIdx =
        initialIdx !== undefined
          ? initialIdx
          : selectedIdx >= 0 && !options[selectedIdx]?.disabled
            ? selectedIdx
            : findNextEnabled(options, 0, 1);
      setActiveIdx(targetIdx);
      setOpen(true);
    },
    [disabled, options, selectedIdx, updatePosition],
  );

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const commitIdx = useCallback(
    (idx: number) => {
      const opt = options[idx];
      if (!opt || opt.disabled) return;
      onChange(opt.value);
      closeMenu(true);
    },
    [closeMenu, onChange, options],
  );

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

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
        openMenu(findNextEnabled(options, options.length - 1, -1));
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIdx((cur) => findNextEnabled(options, cur < 0 ? 0 : cur + 1, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIdx((cur) => findNextEnabled(options, cur < 0 ? options.length - 1 : cur - 1, -1));
        break;
      case 'Home':
        e.preventDefault();
        setActiveIdx(findNextEnabled(options, 0, 1));
        break;
      case 'End':
        e.preventDefault();
        setActiveIdx(findNextEnabled(options, options.length - 1, -1));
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
        <span className={cx('lg-select-val', !selectedOption && 'is-placeholder')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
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
            aria-label={ariaLabel}
            data-lg-theme={portalTheme}
            className={cx('lg-select-pop', pos.openUp && 'is-up', menuClassName)}
            style={menuStyle}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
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
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
