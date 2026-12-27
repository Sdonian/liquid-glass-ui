import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Button } from './Button';
import { GlassSurface } from './GlassSurface';
import { IconClose } from './icons';

export interface ModalProps {
  open: boolean;
  title?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  children?: ReactNode;
}

export function Modal({ open, title, footer, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const hasBody = children !== undefined && children !== null && children !== false;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={hasBody ? 'lg-modal' : 'lg-modal is-no-body'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {title !== undefined && (
        <div className="lg-modal-head">
          <h2 className="lg-modal-title">{title}</h2>
          <Button size="sm" variant="ghost" aria-label="关闭弹窗" onClick={onClose}>
            <IconClose size={14} />
          </Button>
        </div>
      )}
      {hasBody && <div className="lg-modal-body lg-scroll">{children}</div>}
      {footer !== undefined && <div className="lg-modal-foot">{footer}</div>}
    </dialog>
  );
}

export function Drawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title?: ReactNode;
  onClose: () => void;
  children?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, panelRef);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="lg-drawer-mask"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} className="lg-drawer" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : '抽屉面板'}>
        <div className="lg-modal-head">
          <h2 className="lg-modal-title">{title}</h2>
          <Button size="sm" variant="ghost" aria-label="关闭抽屉" onClick={onClose}>
            <IconClose size={14} />
          </Button>
        </div>
        <div className="lg-modal-body lg-scroll">{children}</div>
      </div>
    </div>
  );
}

export function Banner({
  tone = 'info',
  style,
  className,
  children,
}: {
  tone?: 'info' | 'ok' | 'warn' | 'danger';
  style?: CSSProperties;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={className ? `lg-banner is-${tone} ${className}` : `lg-banner is-${tone}`}
      style={style}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}

export function Empty({
  title = '暂无数据',
  description,
  action,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className ? `lg-empty ${className}` : 'lg-empty'}>
      <div className="lg-empty-title">{title}</div>
      {description && <div className="lg-empty-desc">{description}</div>}
      {action && <div>{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <GlassSurface level="surface" className="lg-stat">
      <div className="lg-stat-label">{label}</div>
      <div className="lg-stat-value">{value}</div>
      {hint && <div className="lg-stat-hint">{hint}</div>}
    </GlassSurface>
  );
}

export function Progress({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="lg-progress" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      <div className="lg-progress-bar" style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function ScrollDock() {
  const scrollToPos = (top: number) => {
    if (typeof window === 'undefined') return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="lg-scroll-dock" aria-label="快捷滚动">
      <Button
        size="sm"
        variant="ghost"
        aria-label="回到顶部"
        onClick={() => scrollToPos(0)}
      >
        ↑
      </Button>
      <Button
        size="sm"
        variant="ghost"
        aria-label="滚到底部"
        onClick={() => scrollToPos(document.documentElement.scrollHeight)}
      >
        ↓
      </Button>
    </div>
  );
}
