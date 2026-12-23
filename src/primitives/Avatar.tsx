import type { ReactNode } from 'react';

export interface AvatarProps {
  text?: string;
  icon?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ariaLabel?: string;
}

export function Avatar({ text, icon, size = 'md', className, ariaLabel }: AvatarProps) {
  const initial = text ? text.trim().slice(0, 2).toUpperCase() : '';
  return (
    <span
      className={['lg-avatar', `is-${size}`, className ?? ''].filter(Boolean).join(' ')}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      {icon ?? initial}
    </span>
  );
}
