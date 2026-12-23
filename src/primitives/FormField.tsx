import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';

export interface FormFieldProps {
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  layout?: 'vertical' | 'horizontal';
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  required = false,
  hint,
  error,
  htmlFor,
  layout = 'vertical',
  className,
  children,
}: FormFieldProps) {
  const autoId = useId();
  const fieldId = htmlFor ?? autoId;
  const msgId = `${fieldId}-msg`;
  const hasMsg = Boolean(error || hint);

  let control = children;
  if (isValidElement(children)) {
    const el = children as ReactElement<Record<string, unknown>>;
    control = cloneElement(el, {
      id: el.props.id ?? fieldId,
      'aria-invalid': error ? true : el.props['aria-invalid'],
      'aria-describedby': hasMsg
        ? [el.props['aria-describedby'], msgId].filter(Boolean).join(' ')
        : el.props['aria-describedby'],
    });
  }

  return (
    <div
      className={[
        'lg-field',
        layout === 'horizontal' ? 'is-horizontal' : '',
        error ? 'is-error' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {label !== undefined && (
        <label className="lg-field-label" htmlFor={fieldId}>
          {required && (
            <span className="lg-field-req" aria-hidden="true">
              *
            </span>
          )}
          <span>{label}</span>
        </label>
      )}
      <div className="lg-field-ctrl">
        {control}
        {error ? (
          <div id={msgId} className="lg-field-error" role="alert">
            {error}
          </div>
        ) : hint ? (
          <div id={msgId} className="lg-field-hint">
            {hint}
          </div>
        ) : null}
      </div>
    </div>
  );
}
