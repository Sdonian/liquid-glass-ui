import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export type OverlayPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: ReactNode;
  placement?: OverlayPlacement;
  className?: string;
  children: ReactNode;
}

export function Tooltip({ content, placement = 'top', className, children }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  return (
    <span
      className={['lg-tooltip-wrap', className ?? ''].filter(Boolean).join(' ')}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-describedby={open ? tipId : undefined}
    >
      {children}
      {open && content !== null && content !== undefined && (
        <span id={tipId} role="tooltip" className={`lg-tooltip is-${placement}`}>
          {content}
        </span>
      )}
    </span>
  );
}

export interface PopoverProps {
  title?: ReactNode;
  content: ReactNode;
  trigger?: 'click' | 'hover';
  placement?: OverlayPlacement;
  className?: string;
  children: ReactNode;
}

export function Popover({
  title,
  content,
  trigger = 'click',
  placement = 'bottom',
  className,
  children,
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || trigger !== 'click') return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, trigger]);

  return (
    <div
      ref={rootRef}
      className={['lg-popover-wrap', className ?? ''].filter(Boolean).join(' ')}
      onMouseEnter={trigger === 'hover' ? () => setOpen(true) : undefined}
      onMouseLeave={trigger === 'hover' ? () => setOpen(false) : undefined}
    >
      <div
        className="lg-popover-trigger"
        onClick={trigger === 'click' ? () => setOpen((v) => !v) : undefined}
        aria-expanded={open}
      >
        {children}
      </div>
      {open && (
        <div className={`lg-popover-panel is-${placement}`} role="dialog">
          {title !== undefined && <div className="lg-popover-title">{title}</div>}
          <div className="lg-popover-body">{content}</div>
        </div>
      )}
    </div>
  );
}
