import type { CSSProperties, ReactNode } from 'react';

export interface SliderProps {
  id?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  showValue?: boolean;
  formatValue?: (value: number) => ReactNode;
  className?: string;
  'aria-label'?: string;
  onChange: (value: number) => void;
}

export function Slider({
  id,
  value,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  showValue = false,
  formatValue,
  className,
  'aria-label': ariaLabel,
  onChange,
}: SliderProps) {
  const span = Math.max(1e-9, max - min);
  const clamped = Math.min(max, Math.max(min, value));
  const pct = ((clamped - min) / span) * 100;

  return (
    <div className={['lg-slider-wrap', disabled ? 'is-disabled' : '', className ?? ''].filter(Boolean).join(' ')}>
      <input
        id={id}
        type="range"
        className="lg-slider"
        min={min}
        max={max}
        step={step}
        value={clamped}
        disabled={disabled}
        aria-label={ariaLabel}
        style={{ '--lg-slider-pct': `${pct}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {showValue && (
        <span className="lg-slider-val">
          {formatValue ? formatValue(clamped) : clamped}
        </span>
      )}
    </div>
  );
}
