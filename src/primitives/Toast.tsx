import { useEffect, useState } from 'react';

interface ToastRecord {
  id: number;
  message: string;
}

type Listener = (items: ToastRecord[]) => void;

let seq = 1;
let records: ToastRecord[] = [];
const listeners = new Set<Listener>();

function notify() {
  for (const fn of listeners) fn([...records]);
}

export const toast = {
  show(message: string, duration = 2600): void {
    const id = seq++;
    records = [...records.slice(-3), { id, message }];
    notify();
    window.setTimeout(() => {
      records = records.filter((r) => r.id !== id);
      notify();
    }, duration);
  },
  success(message: string, duration?: number): void {
    this.show(`✓ ${message}`, duration);
  },
  info(message: string, duration?: number): void {
    this.show(`ℹ ${message}`, duration);
  },
  error(message: string, duration?: number): void {
    this.show(`✕ ${message}`, duration);
  },
};

export function ToastHost() {
  const [items, setItems] = useState<ToastRecord[]>([]);
  useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;
  return (
    <div className="lg-toast-host" role="status" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className="lg-toast-item">
          {item.message}
        </div>
      ))}
    </div>
  );
}
