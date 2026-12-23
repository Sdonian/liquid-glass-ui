import { Fragment, type ReactNode } from 'react';

export interface BreadcrumbItem {
  key: string;
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function Breadcrumb({
  items,
  separator = '/',
  className,
  ariaLabel = '面包屑导航',
}: BreadcrumbProps) {
  return (
    <nav className={['lg-breadcrumb', className ?? ''].filter(Boolean).join(' ')} aria-label={ariaLabel}>
      <ol className="lg-breadcrumb-list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={item.key}>
              <li className="lg-breadcrumb-item">
                {isLast ? (
                  <span className="lg-breadcrumb-current" aria-current="page">
                    {item.label}
                  </span>
                ) : item.href ? (
                  <a className="lg-breadcrumb-link" href={item.href} onClick={item.onClick}>
                    {item.label}
                  </a>
                ) : item.onClick ? (
                  <button type="button" className="lg-breadcrumb-link" onClick={item.onClick}>
                    {item.label}
                  </button>
                ) : (
                  <span className="lg-breadcrumb-text">{item.label}</span>
                )}
              </li>
              {!isLast && (
                <li className="lg-breadcrumb-sep" aria-hidden="true">
                  {separator}
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
