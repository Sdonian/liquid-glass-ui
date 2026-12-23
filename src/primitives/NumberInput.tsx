import { forwardRef, type ReactNode } from 'react';
import { IconChevronDown, IconChevronUp } from './icons';

export interface NumberInputProps {
  id?: string;
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  suffix?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

function clampAndRound(raw: number, min?: number, max?: number, precision?: number): number {
  let n = raw;
  if (min !== undefined && n < min) n = min;
  if (max !== undefined && n > max) n = max;
  if (precision !== undefined && precision >= 0) {
    const f = 10 ** precision;
    n = Math.round(n * f) / f;
  }
  return n;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    id,
    value,
    onChange,
    min,
    max,
    step = 1,
    precision,
    suffix,
    placeholder,
    disabled = false,
    className,
    'aria-label': ariaLabel,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
  },
  ref,
) {
  const stepBy = (dir: -1 | 1) => {
    if (disabled) return;
    const base = value ?? (min !== undefined ? min : 0);
    onChange(clampAndRound(base + dir * step, min, max, precision));
  };

  return (
    <div className={['lg-num-input', disabled ? 'is-disabled' : '', className ?? ''].filter(Boolean).join(' ')}>
      <input
        ref={ref}
        id={id}
        type="number"
        className="lg-num-field"
        value={value === null ? '' : String(value)}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onChange={(e) => {
          const text = e.target.value.trim();
          if (text === '') {
            onChange(null);
            return;
          }
          const parsed = Number(text);
          if (!Number.isFinite(parsed)) return;
          onChange(parsed);
        }}
        onBlur={() => {
          if (value === null) return;
          const next = clampAndRound(value, min, max, precision);
          if (next !== value) onChange(next);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            stepBy(1);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            stepBy(-1);
          }
        }}
      />
      {suffix !== undefined && <span className="lg-num-suffix">{suffix}</span>}
      <div className="lg-num-steps" aria-hidden="true">
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled || (max !== undefined && value !== null && value >= max)}
          onClick={() => stepBy(1)}
        >
          <IconChevronUp size={11} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled || (min !== undefined && value !== null && value <= min)}
          onClick={() => stepBy(-1)}
        >
          <IconChevronDown size={11} />
        </button>
      </div>
    </div>
  );
});
