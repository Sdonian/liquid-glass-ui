import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

export type TagTone = 'neutral' | 'accent' | 'ok' | 'warn' | 'danger';

export function Tag({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: TagTone;
  className?: string;
  children: ReactNode;
}) {
  const cls = ['lg-tag', tone !== 'neutral' ? `is-${tone}` : '', className ?? ''].filter(Boolean).join(' ');
  return <span className={cls}>{children}</span>;
}

export function Badge({
  count,
  max = 99,
  className,
}: {
  count: number;
  max?: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return <span className={`lg-badge${className ? ` ${className}` : ''}`}>{count > max ? `${max}+` : count}</span>;
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  prefix?: ReactNode;
  suffix?: ReactNode;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { prefix, suffix, wrapperClassName, className, ...rest },
  ref,
) {
  return (
    <label className={`lg-input-wrap${wrapperClassName ? ` ${wrapperClassName}` : ''}`}>
      {prefix}
      <input ref={ref} className={`lg-input${className ? ` ${className}` : ''}`} {...rest} />
      {suffix}
    </label>
  );
});

export const SearchInput = forwardRef<HTMLInputElement, InputProps>(function SearchInput(props, ref) {
  return (
    <Input
      ref={ref}
      type="search"
      prefix={
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      }
      {...props}
    />
  );
});

export function Switch({
  checked,
  onChange,
  disabled,
  'aria-label': ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  'aria-label'?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={`lg-switch${checked ? ' is-checked' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="lg-switch-thumb" />
    </button>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  'aria-label': ariaLabel,
}: {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  'aria-label'?: string;
}) {
  return (
    <div className="lg-segmented" role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          disabled={opt.disabled}
          className={`lg-seg-btn${value === opt.value ? ' is-active' : ''}`}
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export interface TabItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export function Tabs({
  activeKey,
  items,
  onChange,
}: {
  activeKey: string;
  items: TabItem[];
  onChange: (key: string) => void;
}) {
  const current = items.find((i) => i.key === activeKey) ?? items[0];
  return (
    <div>
      <div className="lg-tabs-bar" role="tablist">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            disabled={item.disabled}
            aria-selected={item.key === current?.key}
            className={`lg-tab-btn${item.key === current?.key ? ' is-active' : ''}`}
            onClick={() => onChange(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {current && (
        <div className="lg-tabs-panel" role="tabpanel">
          {current.content}
        </div>
      )}
    </div>
  );
}
