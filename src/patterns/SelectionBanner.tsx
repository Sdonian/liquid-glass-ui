import type { ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { Banner } from '../primitives/Overlay';

export interface SelectionBannerProps {
  /** 已选数量 */
  count: number;
  /** 数量单位，默认「条」 */
  unit?: string;
  /** 自定义左侧文案（覆盖默认「已选 N 条」） */
  label?: ReactNode;
  /** 当前列表是否已全选 */
  allSelected: boolean;
  onToggleAll: () => void;
  onClear: () => void;
  toggleAllLabel?: string;
  clearLabel?: string;
  disabled?: boolean;
  className?: string;
  /** 中间追加的批量操作按钮（如归档、导出、删除） */
  children?: ReactNode;
}

export function SelectionBanner({
  count,
  unit = '条',
  label,
  allSelected,
  onToggleAll,
  onClear,
  toggleAllLabel,
  clearLabel = '清除选择',
  disabled = false,
  className,
  children,
}: SelectionBannerProps) {
  return (
    <Banner
      tone="ok"
      className={className ? `lg-selection-banner ${className}` : 'lg-selection-banner'}
    >
      {label ?? (
        <span className="lg-selection-count">
          已选 <b>{count}</b> {unit}
        </span>
      )}
      <Button size="sm" onClick={onToggleAll} disabled={disabled}>
        {toggleAllLabel ?? (allSelected ? '取消全选' : '全选本列表')}
      </Button>
      {children}
      <span className="lg-selection-spacer" aria-hidden="true" />
      <Button size="sm" variant="ghost" onClick={onClear} disabled={disabled}>
        {clearLabel}
      </Button>
    </Banner>
  );
}
