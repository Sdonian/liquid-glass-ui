import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export interface OverflowScrollerProps {
  children: ReactNode;
  /** 可选：内容数量变化时触发重新测量溢出状态 */
  watchKey?: string | number;
  /** 单次点击箭头的滚动比例（默认容器宽度的 0.65） */
  stepRatio?: number;
  /** 最小单次滚动像素，默认 140 */
  minStepPx?: number;
  className?: string;
  trackClassName?: string;
  /** 无障碍标签前缀 */
  ariaLabel?: string;
}

/**
 * 通用横向溢出滚动容器：
 * 仅在内容实际溢出对应方向时显示左右箭头按钮，并支持鼠标垂直滚轮转为横向滚动。
 */
export function OverflowScroller({
  children,
  watchKey,
  stepRatio = 0.65,
  minStepPx = 140,
  className,
  trackClassName,
  ariaLabel = '内容区域',
}: OverflowScrollerProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 2);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    sync();
    const el = trackRef.current;
    if (!el) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    window.addEventListener('resize', sync);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, [sync, watchKey]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(minStepPx, Math.round(el.clientWidth * stepRatio));
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className={className ? `lg-hscroller ${className}` : 'lg-hscroller'}>
      {canLeft && (
        <button
          type="button"
          className="lg-hscroller-arrow is-left"
          aria-label={`向左滚动${ariaLabel}`}
          onClick={() => scrollByDir(-1)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}
      <div
        ref={trackRef}
        className={trackClassName ? `lg-hscroller-track ${trackClassName}` : 'lg-hscroller-track'}
        onScroll={sync}
        onWheel={(e) => {
          const el = trackRef.current;
          if (!el || el.scrollWidth <= el.clientWidth + 1) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            el.scrollLeft += e.deltaY;
            sync();
          }
        }}
      >
        {children}
      </div>
      {canRight && (
        <button
          type="button"
          className="lg-hscroller-arrow is-right"
          aria-label={`向右滚动${ariaLabel}`}
          onClick={() => scrollByDir(1)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      )}
    </div>
  );
}
