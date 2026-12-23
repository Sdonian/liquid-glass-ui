import { forwardRef } from 'react';
import { IconClose } from './icons';

export interface DatePickerProps {
  id?: string;
  value: string;
  mode?: 'date' | 'time' | 'datetime-local';
  min?: string;
  max?: string;
  disabled?: boolean;
  clearable?: boolean;
  placeholder?: string;
  className?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  onChange: (value: string) => void;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  {
    id,
    value,
    mode = 'date',
    min,
    max,
    disabled = false,
    clearable = false,
    placeholder,
    className,
    'aria-label': ariaLabel,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    onChange,
  },
  ref,
) {
  return (
    <div className={['lg-input-wrap lg-date-picker', disabled ? 'is-disabled' : '', className ?? ''].filter(Boolean).join(' ')}>
      <input
        ref={ref}
        id={id}
        type={mode}
        className="lg-input"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      {clearable && value && !disabled && (
        <button
          type="button"
          className="lg-select-clear"
          aria-label="清空日期"
          onClick={() => onChange('')}
        >
          <IconClose size={12} />
        </button>
      )}
    </div>
  );
});
