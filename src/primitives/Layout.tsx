import type { CSSProperties, ReactNode } from 'react';

export interface PageContainerProps {
  /** 可选最大宽度（如 640 / '1200px'） */
  maxWidth?: number | string;
  /** 子区块垂直间距（默认 'md' = 14px） */
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function PageContainer({
  maxWidth,
  gap = 'md',
  className,
  style,
  children,
}: PageContainerProps) {
  const mergedStyle: CSSProperties | undefined =
    maxWidth !== undefined || style
      ? {
          ...(maxWidth !== undefined
            ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }
            : null),
          ...style,
        }
      : undefined;

  return (
    <div
      className={['lg-page', gap !== 'md' ? `is-gap-${gap}` : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}

export interface ToolbarProps {
  /** 左侧主操作/筛选组 */
  left?: ReactNode;
  /** 右侧辅助操作/状态组 */
  right?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** 直接传入子元素（不使用 left/right 插槽时） */
  children?: ReactNode;
}

export function Toolbar({ left, right, className, style, children }: ToolbarProps) {
  return (
    <div className={['lg-toolbar', className ?? ''].filter(Boolean).join(' ')} style={style}>
      {left !== undefined && <div className="lg-toolbar-group">{left}</div>}
      {children}
      {right !== undefined && <div className="lg-toolbar-group">{right}</div>}
    </div>
  );
}

export interface AutoGridProps {
  /**
   * 栅格列模式：
   * - `'auto'`（默认）：按 `minItemWidth` 自适应填充（适合 KPI StatCard 卡片组）
   * - `2 | 3 | 4`：固定等分列，在窄窗口（@container lg-win）或窄屏下自动折叠为单列/双列
   */
  cols?: 'auto' | 2 | 3 | 4;
  /** `cols="auto"` 时的单列最小宽度（默认 170px） */
  minItemWidth?: number | string;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function AutoGrid({
  cols = 'auto',
  minItemWidth = 170,
  gap = 'md',
  className,
  style,
  children,
}: AutoGridProps) {
  const cls = [
    'lg-grid',
    cols === 'auto' ? 'is-auto' : `is-cols-${cols}`,
    gap !== 'md' ? `is-gap-${gap}` : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const mergedStyle: CSSProperties | undefined =
    cols === 'auto' && minItemWidth !== 170
      ? {
          gridTemplateColumns: `repeat(auto-fit, minmax(${typeof minItemWidth === 'number' ? `${minItemWidth}px` : minItemWidth}, 1fr))`,
          ...style,
        }
      : style;

  return (
    <div className={cls} style={mergedStyle}>
      {children}
    </div>
  );
}
