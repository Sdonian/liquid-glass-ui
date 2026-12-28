import { useEffect, useState } from 'react';
import { IconAlert, IconCheck, IconClose, IconInfo } from './icons';

export type ToastTone = 'default' | 'success' | 'info' | 'warning' | 'error';

interface ToastRecord {
  id: number;
  message: string;
  tone: ToastTone;
}

type Listener = (items: ToastRecord[]) => void;

let seq = 1;
let records: ToastRecord[] = [];
const listeners = new Set<Listener>();

function notify() {
  for (const fn of listeners) fn([...records]);
}

function push(message: string, tone: ToastTone, duration = 2600): void {
  const id = seq++;
  records = [...records.slice(-3), { id, message, tone }];
  notify();
  if (typeof window !== 'undefined') {
    window.setTimeout(() => {
      records = records.filter((r) => r.id !== id);
      notify();
    }, duration);
  }
}

export const toast = {
  show(message: string, duration = 2600): void {
    push(message, 'default', duration);
  },
  success(message: string, duration?: number): void {
    push(message, 'success', duration);
  },
  info(message: string, duration?: number): void {
    push(message, 'info', duration);
  },
  warning(message: string, duration?: number): void {
    push(message, 'warning', duration);
  },
  warn(message: string, duration?: number): void {
    push(message, 'warning', duration);
  },
  error(message: string, duration?: number): void {
    push(message, 'error', duration);
  },
};

function renderToneIcon(tone: ToastTone) {
  if (tone === 'success') return <IconCheck size={14} strokeWidth={2.2} />;
  if (tone === 'info') return <IconInfo size={14} />;
  if (tone === 'warning') return <IconAlert size={14} />;
  if (tone === 'error') return <IconClose size={14} strokeWidth={2.2} />;
  return null;
}

export function ToastHost() {
  const [items, setItems] = useState<ToastRecord[]>([]);
  useEffect(() => {
    if (records.length > 0) setItems([...records]);
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;
  return (
    <div className="lg-toast-host" role="status" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className={`lg-toast-item${item.tone !== 'default' ? ` is-${item.tone}` : ''}`}>
          {renderToneIcon(item.tone)}
          <span>{item.message}</span>
        </div>
      ))}
    </div>
  );
}
