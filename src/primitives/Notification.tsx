import { useEffect, useState, type ReactNode } from 'react';
import { IconClose } from './icons';

export type NotificationTone = 'info' | 'success' | 'warning' | 'error';

export interface NotificationOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: NotificationTone;
  duration?: number;
  action?: ReactNode;
}

interface NotificationRecord extends NotificationOptions {
  id: number;
  tone: NotificationTone;
}

type Listener = (items: NotificationRecord[]) => void;

let seq = 1;
let records: NotificationRecord[] = [];
const listeners = new Set<Listener>();
const timers = new Map<number, number>();

function emit() {
  const snapshot = [...records];
  for (const fn of listeners) fn(snapshot);
}

function dismiss(id: number) {
  const t = timers.get(id);
  if (t !== undefined) {
    if (typeof window !== 'undefined') window.clearTimeout(t);
    timers.delete(id);
  }
  records = records.filter((r) => r.id !== id);
  emit();
}

export const notification = {
  open(opts: NotificationOptions): number {
    const id = seq++;
    const rec: NotificationRecord = {
      ...opts,
      id,
      tone: opts.tone ?? 'info',
    };
    records = [...records.slice(-4), rec];
    emit();
    const duration = opts.duration ?? 4500;
    if (duration > 0 && typeof window !== 'undefined') {
      const t = window.setTimeout(() => dismiss(id), duration);
      timers.set(id, t);
    }
    return id;
  },
  success(opts: Omit<NotificationOptions, 'tone'>): number {
    return this.open({ ...opts, tone: 'success' });
  },
  info(opts: Omit<NotificationOptions, 'tone'>): number {
    return this.open({ ...opts, tone: 'info' });
  },
  warning(opts: Omit<NotificationOptions, 'tone'>): number {
    return this.open({ ...opts, tone: 'warning' });
  },
  error(opts: Omit<NotificationOptions, 'tone'>): number {
    return this.open({ ...opts, tone: 'error' });
  },
  close(id: number): void {
    dismiss(id);
  },
  clear(): void {
    if (typeof window !== 'undefined') {
      for (const t of timers.values()) window.clearTimeout(t);
    }
    timers.clear();
    records = [];
    emit();
  },
};

export function NotificationHost({
  placement = 'top-right',
}: {
  placement?: 'top-right' | 'bottom-right';
}) {
  const [items, setItems] = useState<NotificationRecord[]>([]);
  useEffect(() => {
    if (records.length > 0) setItems([...records]);
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;
  return (
    <div className={`lg-notif-host is-${placement}`} role="region" aria-label="系统通知">
      {items.map((item) => (
        <div
          key={item.id}
          className={`lg-notif-item is-${item.tone}`}
          role={item.tone === 'error' ? 'alert' : 'status'}
        >
          <div className="lg-notif-body">
            <div className="lg-notif-head">
              <div className="lg-notif-title">{item.title}</div>
              <button
                type="button"
                className="lg-notif-close"
                aria-label="关闭通知"
                onClick={() => dismiss(item.id)}
              >
                <IconClose size={12} />
              </button>
            </div>
            {item.description !== undefined && (
              <div className="lg-notif-desc">{item.description}</div>
            )}
            {item.action !== undefined && (
              <div className="lg-notif-action">{item.action}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
