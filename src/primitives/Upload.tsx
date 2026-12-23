import { useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { IconClose } from './icons';

export interface UploadFileItem {
  id: string;
  name: string;
  size: number;
  file?: File;
}

export interface UploadProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  dragger?: boolean;
  label?: ReactNode;
  hint?: ReactNode;
  files?: UploadFileItem[];
  className?: string;
  onFilesSelected: (files: File[]) => void;
  onRemove?: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function Upload({
  accept,
  multiple = false,
  disabled = false,
  dragger = false,
  label = '选择文件',
  hint,
  files,
  className,
  onFilesSelected,
  onRemove,
}: UploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const pick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const emitFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFilesSelected(Array.from(list));
  };

  return (
    <div className={['lg-upload', className ?? ''].filter(Boolean).join(' ')}>
      <input
        ref={inputRef}
        type="file"
        className="lg-sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          emitFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {dragger ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          className={['lg-upload-drop', dragging ? 'is-drag' : '', disabled ? 'is-disabled' : '']
            .filter(Boolean)
            .join(' ')}
          onClick={pick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pick();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!disabled) emitFiles(e.dataTransfer.files);
          }}
        >
          <span className="lg-upload-title">{label}</span>
          {hint && <span className="lg-upload-hint">{hint}</span>}
        </div>
      ) : (
        <div className="lg-upload-inline">
          <Button disabled={disabled} onClick={pick}>
            {label}
          </Button>
          {hint && <span className="lg-upload-hint">{hint}</span>}
        </div>
      )}

      {files && files.length > 0 && (
        <ul className="lg-upload-list">
          {files.map((item) => (
            <li key={item.id} className="lg-upload-item">
              <span className="lg-upload-name" title={item.name}>{item.name}</span>
              <span className="lg-upload-size">{formatBytes(item.size)}</span>
              {onRemove && (
                <button
                  type="button"
                  className="lg-upload-rm"
                  aria-label={`移除 ${item.name}`}
                  onClick={() => onRemove(item.id)}
                >
                  <IconClose size={12} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
