import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';

export interface PopconfirmProps {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  danger?: boolean;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  disabled?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
  children: ReactNode;
}

export function Popconfirm({
  title,
  description,
  confirmLabel = '确定',
  cancelLabel = '取消',
  danger = true,
  placement = 'top',
  disabled = false,
  onConfirm,
  onCancel,
  children,
}: PopconfirmProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        onCancel?.();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        onCancel?.();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onCancel]);

  return (
    <div ref={rootRef} className="lg-popover-wrap">
      <div
        className="lg-popover-trigger"
        onClick={() => {
          if (!disabled) setOpen((v) => !v);
        }}
        aria-expanded={open}
      >
        {children}
      </div>
      {open && (
        <div className={`lg-popover-panel lg-popconfirm is-${placement}`} role="dialog">
          <div className="lg-popover-title">{title}</div>
          {description !== undefined && <div className="lg-popover-body">{description}</div>}
          <div className="lg-popconfirm-acts">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setOpen(false);
                onCancel?.();
              }}
            >
              {cancelLabel}
            </Button>
            <Button
              size="sm"
              variant={danger ? 'danger' : 'primary'}
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
