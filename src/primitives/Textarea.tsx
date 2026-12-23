import { forwardRef, type TextareaHTMLAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  monospace?: boolean;
  resize?: 'none' | 'vertical';
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { monospace = false, resize = 'vertical', rows = 4, className, style, ...rest },
  ref,
) {
  const cls = [
    'lg-textarea',
    monospace ? 'is-mono' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cls}
      style={{ resize, ...style }}
      {...rest}
    />
  );
});
