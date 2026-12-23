import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

export interface CopyButtonProps {
  /** 要复制到剪贴板的文本 */
  text: string;
  /** 默认按钮文案 */
  label?: ReactNode;
  /** 复制成功后的临时文案 */
  copiedLabel?: ReactNode;
  /** 成功态持续毫秒数，默认 1500ms */
  resetMs?: number;
  size?: ButtonSize;
  variant?: ButtonVariant;
  className?: string;
  title?: string;
  'aria-label'?: string;
  onCopied?: (text: string) => void;
  onError?: (err: unknown) => void;
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback to execCommand below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  text,
  label = '复制',
  copiedLabel = '已复制',
  resetMs = 1500,
  size = 'sm',
  variant = 'ghost',
  className,
  title = '复制内容',
  'aria-label': ariaLabel = '复制内容',
  onCopied,
  onError,
}: CopyButtonProps) {
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async () => {
    try {
      const ok = await copyToClipboard(text);
      if (!ok) {
        onError?.(new Error('Clipboard copy failed'));
        return;
      }
      setDone(true);
      onCopied?.(text);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setDone(false), resetMs);
    } catch (err) {
      onError?.(err);
    }
  };

  return (
    <Button
      size={size}
      variant={variant}
      className={['lg-copy-btn', done ? 'is-ok' : '', className ?? ''].filter(Boolean).join(' ')}
      title={title}
      aria-label={ariaLabel}
      onClick={() => void handleClick()}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {done ? (
          <polyline points="20 6 9 17 4 12" />
        ) : (
          <>
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </>
        )}
      </svg>
      <span>{done ? copiedLabel : label}</span>
    </Button>
  );
}
