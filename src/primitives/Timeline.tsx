import type { ReactNode } from 'react';

export type TimelineTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface TimelineItem {
  key: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  tone?: TimelineTone;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={['lg-timeline', className ?? ''].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <li key={item.key} className={`lg-timeline-item is-${item.tone ?? 'neutral'}`}>
          <span className="lg-timeline-dot" aria-hidden="true" />
          <div className="lg-timeline-body">
            <div className="lg-timeline-head">
              <span className="lg-timeline-title">{item.title}</span>
              {item.timestamp && <span className="lg-timeline-ts">{item.timestamp}</span>}
            </div>
            {item.description && <div className="lg-timeline-desc">{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
