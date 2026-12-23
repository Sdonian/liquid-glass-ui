import { forwardRef, useEffect, useId, useRef, type ReactNode } from 'react';
import { IconCheck, IconMinus } from './icons';

export interface CheckboxProps {
  id?: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  className?: string;
  onChange: (checked: boolean) => void;
  'aria-label'?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    id,
    checked,
    indeterminate = false,
    disabled = false,
    label,
    description,
    className,
    onChange,
    'aria-label': ariaLabel,
  },
  forwardedRef,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const localRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (localRef.current) localRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const setRef = (node: HTMLInputElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  return (
    <label
      htmlFor={inputId}
      className={[
        'lg-checkbox',
        checked ? 'is-checked' : '',
        indeterminate ? 'is-indeterminate' : '',
        disabled ? 'is-disabled' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        ref={setRef}
        id={inputId}
        type="checkbox"
        className="lg-checkbox-native"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="lg-checkbox-box" aria-hidden="true">
        {indeterminate ? <IconMinus size={11} strokeWidth={2.6} /> : checked ? <IconCheck size={11} strokeWidth={2.6} /> : null}
      </span>
      {(label !== undefined || description !== undefined) && (
        <span className="lg-checkbox-text">
          {label !== undefined && <span className="lg-checkbox-label">{label}</span>}
          {description !== undefined && <span className="lg-checkbox-desc">{description}</span>}
        </span>
      )}
    </label>
  );
});

export interface CheckboxOption<V extends string | number = string> {
  value: V;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps<V extends string | number = string> {
  options: CheckboxOption<V>[];
  values: V[];
  onChange: (values: V[]) => void;
  direction?: 'horizontal' | 'vertical';
  className?: string;
  ariaLabel?: string;
}

export function CheckboxGroup<V extends string | number = string>({
  options,
  values,
  onChange,
  direction = 'horizontal',
  className,
  ariaLabel,
}: CheckboxGroupProps<V>) {
  const toggle = (val: V, nextChecked: boolean) => {
    const set = new Set(values);
    if (nextChecked) set.add(val);
    else set.delete(val);
    onChange(Array.from(set));
  };

  return (
    <div
      className={['lg-checkbox-group', direction === 'vertical' ? 'is-vertical' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((opt) => (
        <Checkbox
          key={String(opt.value)}
          checked={values.includes(opt.value)}
          disabled={opt.disabled}
          label={opt.label}
          description={opt.description}
          onChange={(next) => toggle(opt.value, next)}
        />
      ))}
    </div>
  );
}
