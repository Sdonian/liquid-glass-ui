import { useId, type ReactNode } from 'react';

export interface RadioOption<V extends string | number = string> {
  value: V;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<V extends string | number = string> {
  options: RadioOption<V>[];
  value: V;
  onChange: (value: V) => void;
  direction?: 'horizontal' | 'vertical';
  name?: string;
  className?: string;
  ariaLabel?: string;
}

export function RadioGroup<V extends string | number = string>({
  options,
  value,
  onChange,
  direction = 'horizontal',
  name,
  className,
  ariaLabel,
}: RadioGroupProps<V>) {
  const autoName = useId();
  const groupName = name ?? autoName;
  return (
    <div
      className={['lg-radio-group', direction === 'vertical' ? 'is-vertical' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const checked = opt.value === value;
        return (
          <label
            key={String(opt.value)}
            className={['lg-radio-item', checked ? 'is-checked' : '', opt.disabled ? 'is-disabled' : '']
              .filter(Boolean)
              .join(' ')}
          >
            <input
              type="radio"
              name={groupName}
              value={String(opt.value)}
              checked={checked}
              disabled={opt.disabled}
              onChange={() => onChange(opt.value)}
            />
            <span className="lg-radio-dot" aria-hidden="true" />
            <span className="lg-radio-text">
              <span className="lg-radio-label">{opt.label}</span>
              {opt.description && <span className="lg-radio-desc">{opt.description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}
