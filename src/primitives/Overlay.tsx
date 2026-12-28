import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Button } from './Button';
import { GlassSurface } from './GlassSurface';
import { IconClose } from './icons';

export interface ModalProps {
  open: boolean;
  title?: ReactNode;
  footer?: ReactNode;
  /** 预设宽度档位：sm(420px) / md(560px) / lg(760px) / xl(960px) */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** 自定义宽度（覆盖 size） */
  width?: number | string;
  className?: string;
  onClose: () => void;
  children?: ReactNode;
}

export function Modal({ open, title, footer, size = 'md', width, className, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const hasBody = children !== undefined && children !== null && children !== false;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  const cls = [
    'lg-modal',
    size !== 'md' ? `is-${size}` : '',
    hasBody ? '' : 'is-no-body',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const modalStyle: CSSProperties | undefined =
    width !== undefined
      ? { width: typeof width === 'number' ? `min(${width}px, 92vw)` : width }
      : undefined;

  return (
    <dialog
      ref={ref}
      className={cls}
      style={modalStyle}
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

export interface DrawerProps {
  open: boolean;
  title?: ReactNode;
  /** 抽屉方向（默认 'right'） */
  placement?: 'right' | 'left';
  /** 预设宽度档位：sm(360px) / md(440px) / lg(640px) */
  size?: 'sm' | 'md' | 'lg';
  /** 自定义宽度（覆盖 size） */
  width?: number | string;
  /** 标题栏右侧扩展操作区（位于关闭按钮左侧） */
  extra?: ReactNode;
  /** 抽屉底部操作栏 */
  footer?: ReactNode;
  className?: string;
  onClose: () => void;
  children?: ReactNode;
}

export function Drawer({
  open,
  title,
  placement = 'right',
  size = 'md',
  width,
  extra,
  footer,
  className,
  onClose,
  children,
}: DrawerProps) {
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

  const drawerCls = [
    'lg-drawer',
    placement === 'left' ? 'is-left' : '',
    size !== 'md' ? `is-${size}` : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const drawerStyle: CSSProperties | undefined =
    width !== undefined
      ? { width: typeof width === 'number' ? `min(${width}px, 92vw)` : width }
      : undefined;

  return (
    <div
      className={`lg-drawer-mask${placement === 'left' ? ' is-left' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={drawerCls}
        style={drawerStyle}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : '抽屉面板'}
      >
        <div className="lg-modal-head">
          <h2 className="lg-modal-title">{title}</h2>
          <div className="lg-drawer-actions">
            {extra}
            <Button size="sm" variant="ghost" aria-label="关闭抽屉" onClick={onClose}>
              <IconClose size={14} />
            </Button>
          </div>
        </div>
        <div className="lg-modal-body lg-scroll">{children}</div>
        {footer !== undefined && <div className="lg-modal-foot">{footer}</div>}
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

export type StatCardTone = 'neutral' | 'accent' | 'ok' | 'warn' | 'danger';

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: StatCardTone;
  extra?: ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  tone = 'neutral',
  extra,
  className,
}: StatCardProps) {
  const cls = ['lg-stat', tone !== 'neutral' ? `is-${tone}` : '', className ?? '']
    .filter(Boolean)
    .join(' ');
  return (
    <GlassSurface level="surface" className={cls}>
      <div className="lg-stat-head">
        <div className="lg-stat-label">{label}</div>
        {extra !== undefined && <div className="lg-stat-extra">{extra}</div>}
      </div>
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
