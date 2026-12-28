import type { CSSProperties, ReactNode } from 'react';
import { CopyButton } from './CopyButton';

export interface CodeBlockProps {
  /** 要展示的文本 / 代码 / 日志 / 十六进制帧 */
  code: string;
  /** 可选头部标题或文件名 */
  title?: ReactNode;
  /** 可选语言或格式标签（如 SQL / JSON / HEX） */
  language?: string;
  /** 是否在头部显示一键复制按钮（默认 true） */
  copyable?: boolean;
  /** 最大高度（默认 360px，超出内部滚动） */
  maxHeight?: number | string;
  /** 是否自动换行（默认 true） */
  wrap?: boolean;
  /** code 为空时的占位文案 */
  emptyText?: ReactNode;
  /** 头部右侧自定义扩展内容 */
  extra?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function CodeBlock({
  code,
  title,
  language,
  copyable = true,
  maxHeight = 360,
  wrap = true,
  emptyText = '暂无内容',
  extra,
  className,
  style,
}: CodeBlockProps) {
  const hasContent = code.length > 0;
  const showHeader = title !== undefined || language !== undefined || extra !== undefined || (copyable && hasContent);
  const preStyle: CSSProperties = {
    maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
  };

  return (
    <div className={['lg-code-block', className ?? ''].filter(Boolean).join(' ')} style={style}>
      {showHeader && (
        <div className="lg-code-head">
          <div className="lg-code-head-left">
            {title !== undefined && <span className="lg-code-title">{title}</span>}
            {language && <span className="lg-code-lang">{language}</span>}
          </div>
          <div className="lg-code-head-right">
            {extra}
            {copyable && hasContent && <CopyButton text={code} size="sm" variant="ghost" />}
          </div>
        </div>
      )}
      {hasContent ? (
        <pre
          className={`lg-code-pre lg-scroll${wrap ? ' is-wrap' : ''}`}
          style={preStyle}
        >
          <code>{code}</code>
        </pre>
      ) : (
        <div className="lg-code-empty">{emptyText}</div>
      )}
    </div>
  );
}
