import { useState, type ReactNode } from 'react';
import { IconChevronRight } from './icons';

export interface CollapseItem {
  key: string;
  label: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
}

export interface CollapseProps {
  items: CollapseItem[];
  defaultActiveKey?: string[];
  activeKey?: string[];
  onChange?: (keys: string[]) => void;
  className?: string;
}

export function Collapse({
  items,
  defaultActiveKey = [],
  activeKey,
  onChange,
  className,
}: CollapseProps) {
  const [innerKeys, setInnerKeys] = useState<string[]>(defaultActiveKey);
  const current = activeKey ?? innerKeys;

  const toggle = (key: string) => {
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    if (activeKey === undefined) setInnerKeys(next);
    onChange?.(next);
  };

  return (
    <div className={['lg-collapse', className ?? ''].filter(Boolean).join(' ')}>
      {items.map((item) => {
        const open = current.includes(item.key);
        return (
          <div key={item.key} className={['lg-collapse-item', open ? 'is-open' : ''].filter(Boolean).join(' ')}>
            <button
              type="button"
              className="lg-collapse-head"
              aria-expanded={open}
              disabled={item.disabled}
              onClick={() => toggle(item.key)}
            >
              <span className="lg-collapse-arrow" aria-hidden="true">
                <IconChevronRight size={13} />
              </span>
              <span className="lg-collapse-label">{item.label}</span>
              {item.extra && <span className="lg-collapse-extra">{item.extra}</span>}
            </button>
            {open && <div className="lg-collapse-body">{item.children}</div>}
          </div>
        );
      })}
    </div>
  );
}
