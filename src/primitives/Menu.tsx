import type { ReactNode } from 'react';

export interface MenuItem {
  key: string;
  label?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

export interface MenuProps {
  items: MenuItem[];
  selectedKey?: string;
  mode?: 'vertical' | 'horizontal';
  className?: string;
  ariaLabel?: string;
  onSelect: (key: string) => void;
}

export function Menu({
  items,
  selectedKey,
  mode = 'vertical',
  className,
  ariaLabel = '导航菜单',
  onSelect,
}: MenuProps) {
  return (
    <nav aria-label={ariaLabel}>
      <ul
        className={['lg-menu', mode === 'horizontal' ? 'is-horizontal' : 'is-vertical', className ?? '']
          .filter(Boolean)
          .join(' ')}
        role="menu"
      >
        {items.map((item) => {
          if (item.divider) {
            return <li key={item.key} className="lg-menu-sep" role="separator" />;
          }
          const active = selectedKey === item.key;
          return (
            <li key={item.key} role="none">
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                aria-current={active ? 'page' : undefined}
                className={[
                  'lg-menu-item',
                  active ? 'is-active' : '',
                  item.danger ? 'is-danger' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onSelect(item.key)}
              >
                {item.icon && <span className="lg-menu-ico" aria-hidden="true">{item.icon}</span>}
                <span className="lg-menu-label">{item.label}</span>
                {item.badge !== undefined && <span className="lg-menu-badge">{item.badge}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
