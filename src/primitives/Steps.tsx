import type { ReactNode } from 'react';
import { IconAlert, IconCheck } from './icons';

export type StepStatus = 'wait' | 'process' | 'finish' | 'error';

export interface StepItem {
  key: string;
  title: ReactNode;
  description?: ReactNode;
  status?: StepStatus;
}

export interface StepsProps {
  items: StepItem[];
  current: number;
  direction?: 'horizontal' | 'vertical';
  className?: string;
  onChange?: (index: number) => void;
}

export function Steps({
  items,
  current,
  direction = 'horizontal',
  className,
  onChange,
}: StepsProps) {
  return (
    <ol
      className={['lg-steps', direction === 'vertical' ? 'is-vertical' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item, idx) => {
        const status: StepStatus =
          item.status ?? (idx < current ? 'finish' : idx === current ? 'process' : 'wait');
        const clickable = typeof onChange === 'function';
        return (
          <li key={item.key} className={`lg-step is-${status}`}>
            <button
              type="button"
              className="lg-step-trigger"
              disabled={!clickable}
              aria-current={status === 'process' ? 'step' : undefined}
              onClick={() => onChange?.(idx)}
            >
              <span className="lg-step-icon" aria-hidden="true">
                {status === 'finish' ? <IconCheck size={13} strokeWidth={2.4} /> : status === 'error' ? <IconAlert size={13} /> : idx + 1}
              </span>
              <span className="lg-step-content">
                <span className="lg-step-title">{item.title}</span>
                {item.description !== undefined && (
                  <span className="lg-step-desc">{item.description}</span>
                )}
              </span>
            </button>
            {idx < items.length - 1 && <span className="lg-step-line" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
