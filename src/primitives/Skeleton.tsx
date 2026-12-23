import type { CSSProperties } from 'react';

export interface SkeletonProps {
  variant?: 'text' | 'rect' | 'circle';
  width?: number | string;
  height?: number | string;
  lines?: number;
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 1,
  className,
  style,
}: SkeletonProps) {
  if (variant === 'text' && lines > 1) {
    return (
      <div className={['lg-skeleton-group', className ?? ''].filter(Boolean).join(' ')} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className="lg-skeleton is-text"
            style={{
              width: i === lines - 1 ? '68%' : width ?? '100%',
              height,
              ...style,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <span
      className={['lg-skeleton', `is-${variant}`, className ?? ''].filter(Boolean).join(' ')}
      aria-hidden="true"
      style={{ width, height, ...style }}
    />
  );
}
