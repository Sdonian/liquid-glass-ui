import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface DropdownItem {
  key: string;
  label?: ReactNode;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  onSelect: (key: string) => void;
  align?: 'start' | 'end';
  className?: string;
}

export function Dropdown({ trigger, items, onSelect, align = 'end', className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const enabledIndices = items
    .map((it, i) => (!it.divider && !it.disabled ? i : -1))
    .filter((i) => i >= 0);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (enabledIndices.length === 0) return;
        const pos = enabledIndices.indexOf(activeIdx);
        const nextPos =
          e.key === 'ArrowDown'
            ? (pos + 1) % enabledIndices.length
            : (pos - 1 + enabledIndices.length) % enabledIndices.length;
        setActiveIdx(enabledIndices[nextPos]);
      } else if (e.key === 'Enter' && activeIdx >= 0) {
        const it = items[activeIdx];
        if (it && !it.divider && !it.disabled) {
          e.preventDefault();
          setOpen(false);
          onSelect(it.key);
        }
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, activeIdx, enabledIndices, items, onSelect]);

  return (
    <div ref={rootRef} className={['lg-dropdown', className ?? ''].filter(Boolean).join(' ')}>
      <div
        className="lg-dropdown-trigger"
        onClick={() => {
          setOpen((v) => !v);
          setActiveIdx(-1);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {trigger}
      </div>
      {open && (
        <div className={`lg-dropdown-menu is-${align}`} role="menu">
          {items.map((item, idx) =>
            item.divider ? (
              <div key={item.key} className="lg-dropdown-sep" role="separator" />
            ) : (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={[
                  'lg-dropdown-item',
                  item.danger ? 'is-danger' : '',
                  activeIdx === idx ? 'is-active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  setOpen(false);
                  onSelect(item.key);
                }}
              >
                {item.icon && <span className="lg-dropdown-ico">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
