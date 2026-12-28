import { forwardRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react';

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

export type BadgeTone = 'default' | 'accent' | 'ok' | 'warn' | 'danger';

export interface BadgeProps {
  count?: number;
  max?: number;
  /** 仅显示红点/状态点，不显示数字 */
  dot?: boolean;
  /** 当 count === 0 时仍显示数字（默认 false） */
  showZero?: boolean;
  tone?: BadgeTone;
  /** 包裹子元素时的微调偏移 [x, y]（像素） */
  offset?: [number, number];
  className?: string;
  children?: ReactNode;
}

export function Badge({
  count = 0,
  max = 99,
  dot = false,
  showZero = false,
  tone = 'default',
  offset,
  className,
  children,
}: BadgeProps) {
  const visible = dot || count > 0 || (showZero && count === 0);
  const badgeCls = [
    'lg-badge',
    dot ? 'is-dot' : '',
    tone !== 'default' ? `is-${tone}` : '',
    children !== undefined ? 'is-anchored' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const offsetStyle: CSSProperties | undefined =
    children !== undefined && offset
      ? { transform: `translate(${offset[0]}px, ${offset[1]}px)` }
      : undefined;

  const badgeEl = visible ? (
    <span className={badgeCls} style={offsetStyle} aria-hidden={dot || undefined}>
      {dot ? null : count > max ? `${max}+` : count}
    </span>
  ) : null;

  if (children !== undefined) {
    return (
      <span className="lg-badge-anchor">
        {children}
        {badgeEl}
      </span>
    );
  }
  return badgeEl;
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  prefix?: ReactNode;
  suffix?: ReactNode;
  wrapperClassName?: string;
  /** 当 type="password" 时是否显示显隐切换按钮（默认 true） */
  passwordToggle?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { prefix, suffix, wrapperClassName, className, type, passwordToggle = true, ...rest },
  ref,
) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password' && passwordToggle;
  const resolvedType = isPassword ? (reveal ? 'text' : 'password') : type;

  return (
    <label className={`lg-input-wrap${wrapperClassName ? ` ${wrapperClassName}` : ''}`}>
      {prefix}
      <input ref={ref} type={resolvedType} className={`lg-input${className ? ` ${className}` : ''}`} {...rest} />
      {isPassword && (
        <button
          type="button"
          className="lg-pwd-toggle"
          aria-label={reveal ? '隐藏密码' : '显示密码'}
          onClick={(e) => {
            e.preventDefault();
            setReveal((v) => !v);
          }}
        >
          {reveal ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      )}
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
