import type { ReactNode } from 'react';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  spinning?: boolean;
  tip?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function Spinner({
  size = 'md',
  label = '加载中',
  spinning = true,
  tip,
  className,
  children,
}: SpinnerProps) {
  if (children === undefined) {
    return (
      <span
        className={['lg-spinner-inline', className ?? ''].filter(Boolean).join(' ')}
        role="status"
        aria-label={label}
      >
        <span className={`lg-spinner-ring is-${size}`} aria-hidden="true" />
        {tip && <span className="lg-spinner-tip">{tip}</span>}
      </span>
    );
  }

  return (
    <div className={['lg-spinner-box', className ?? ''].filter(Boolean).join(' ')}>
      <div className={spinning ? 'lg-spinner-content is-dim' : 'lg-spinner-content'}>
        {children}
      </div>
      {spinning && (
        <div className="lg-spinner-mask" role="status" aria-label={label}>
          <span className={`lg-spinner-ring is-${size}`} aria-hidden="true" />
          {tip && <span className="lg-spinner-tip">{tip}</span>}
        </div>
      )}
    </div>
  );
}
