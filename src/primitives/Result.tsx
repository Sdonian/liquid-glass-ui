import type { ReactNode } from 'react';
import { IconAlert, IconCheck, IconClose, IconInfo } from './icons';

export type ResultStatus = 'success' | 'info' | 'warning' | 'error' | '403' | '404' | '500';

export interface ResultProps {
  status?: ResultStatus;
  title: ReactNode;
  subTitle?: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
  className?: string;
}

const DEFAULT_ICON: Record<ResultStatus, ReactNode> = {
  success: <IconCheck size={22} strokeWidth={2.2} />,
  info: <IconInfo size={22} />,
  warning: <IconAlert size={22} />,
  error: <IconClose size={22} strokeWidth={2.2} />,
  '403': '403',
  '404': '404',
  '500': '500',
};

const STATUS_TONE: Record<ResultStatus, 'success' | 'warning' | 'danger' | 'info'> = {
  success: 'success',
  info: 'info',
  warning: 'warning',
  error: 'danger',
  '403': 'danger',
  '404': 'info',
  '500': 'danger',
};

export function Result({
  status = 'info',
  title,
  subTitle,
  icon,
  extra,
  className,
}: ResultProps) {
  const tone = STATUS_TONE[status];
  return (
    <div className={['lg-result', `is-${tone}`, className ?? ''].filter(Boolean).join(' ')}>
      <div className="lg-result-icon" aria-hidden="true">
        {icon ?? DEFAULT_ICON[status]}
      </div>
      <h3 className="lg-result-title">{title}</h3>
      {subTitle !== undefined && <p className="lg-result-sub">{subTitle}</p>}
      {extra !== undefined && <div className="lg-result-extra">{extra}</div>}
    </div>
  );
}
