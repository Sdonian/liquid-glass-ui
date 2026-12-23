import { Fragment, type ReactNode } from 'react';

export interface ChipFilterOption {
  id: string;
  label: ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface ChipFilterGroup {
  id: string;
  label: ReactNode;
  options: ChipFilterOption[];
  selected: string[];
  /** 可选：点击「全部」清空选择（若提供则在该组最前面展示「全部」按钮） */
  allLabel?: ReactNode;
  onToggle: (optionId: string) => void;
  onSelectAll?: () => void;
}

export interface ChipFilterBarProps {
  groups: ChipFilterGroup[];
  compact?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * 通用分组多选 Chip 筛选条：
 * 由分组标签、可选「全部」重置项、多选胶囊及分隔线组成，支持 compact 紧凑模式。
 */
export function ChipFilterBar({
  groups,
  compact = false,
  className,
  ariaLabel = '筛选条件',
}: ChipFilterBarProps) {
  const cls = ['lg-chip-bar', compact ? 'is-compact' : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} role="group" aria-label={ariaLabel}>
      {groups.map((group, gi) => (
        <Fragment key={group.id}>
          {gi > 0 && <span className="lg-chip-sep" aria-hidden="true" />}
          <div className="lg-chip-group">
            <span className="lg-chip-label">{group.label}</span>
            <div className="lg-chip-list">
              {group.onSelectAll && (
                <button
                  type="button"
                  className={`lg-chip-item${group.selected.length === 0 ? ' is-on' : ''}`}
                  aria-pressed={group.selected.length === 0}
                  onClick={group.onSelectAll}
                >
                  {group.allLabel ?? '全部'}
                </button>
              )}
              {group.options.map((opt) => {
                const on = group.selected.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`lg-chip-item${on ? ' is-on' : ''}`}
                    aria-pressed={on}
                    disabled={opt.disabled}
                    title={opt.title}
                    onClick={() => group.onToggle(opt.id)}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
