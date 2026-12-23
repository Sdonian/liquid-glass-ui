import type { CSSProperties, ReactNode } from 'react';

export interface DescriptionItem {
  key?: string;
  label: ReactNode;
  value: ReactNode;
  span?: number;
}

export interface DescriptionsProps {
  items: DescriptionItem[];
  columns?: number;
  compact?: boolean;
  className?: string;
}

export function Descriptions({
  items,
  columns = 2,
  compact = false,
  className,
}: DescriptionsProps) {
  return (
    <dl
      className={['lg-desc', compact ? 'is-compact' : '', className ?? ''].filter(Boolean).join(' ')}
      style={{ '--lg-desc-cols': String(Math.max(1, columns)) } as CSSProperties}
    >
      {items.map((item, idx) => (
        <div
          key={item.key ?? idx}
          className="lg-desc-cell"
          style={item.span && item.span > 1 ? { gridColumn: `span ${item.span}` } : undefined}
        >
          <dt className="lg-desc-label">{item.label}</dt>
          <dd className="lg-desc-value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
