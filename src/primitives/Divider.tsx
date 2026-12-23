import type { ReactNode } from 'react';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  label?: ReactNode;
  className?: string;
}

export function Divider({ orientation = 'horizontal', label, className }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <span
        className={['lg-divider is-vertical', className ?? ''].filter(Boolean).join(' ')}
        role="separator"
        aria-orientation="vertical"
      />
    );
  }

  if (label !== undefined) {
    return (
      <div className={['lg-divider is-labeled', className ?? ''].filter(Boolean).join(' ')} role="separator">
        <span className="lg-divider-line" aria-hidden="true" />
        <span className="lg-divider-text">{label}</span>
        <span className="lg-divider-line" aria-hidden="true" />
      </div>
    );
  }

  return <hr className={['lg-divider is-horizontal', className ?? ''].filter(Boolean).join(' ')} />;
}
