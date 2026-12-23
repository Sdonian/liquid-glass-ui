import type { CSSProperties, ReactNode } from 'react';

export interface SpaceProps {
  direction?: 'horizontal' | 'vertical';
  size?: 'xs' | 'sm' | 'md' | 'lg' | number;
  wrap?: boolean;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

const SIZE_MAP = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
} as const;

const ALIGN_MAP: Record<NonNullable<SpaceProps['align']>, CSSProperties['alignItems']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline',
};

const JUSTIFY_MAP: Record<NonNullable<SpaceProps['justify']>, CSSProperties['justifyContent']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
};

export function Space({
  direction = 'horizontal',
  size = 'sm',
  wrap = false,
  align,
  justify,
  className,
  style,
  children,
}: SpaceProps) {
  const gapPx = typeof size === 'number' ? size : SIZE_MAP[size];
  const mergedStyle: CSSProperties = {
    gap: gapPx,
    ...(align ? { alignItems: ALIGN_MAP[align] } : null),
    ...(justify ? { justifyContent: JUSTIFY_MAP[justify] } : null),
    ...style,
  };
  return (
    <div
      className={[
        'lg-space',
        direction === 'vertical' ? 'is-vertical' : 'is-horizontal',
        wrap ? 'is-wrap' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}
