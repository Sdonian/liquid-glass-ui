import type { CSSProperties, ReactNode } from 'react';

export interface GlassWallpaperProps {
  /**
   * 渲染模式：
   * - `fixed`（默认）：仅渲染全屏固定极光网格背景层（不包内容，同 DesktopShell 背景）
   * - `stage`：作为全屏居中/弹性舞台容器渲染，内置极光网格背景，适用于登录页、引导页等无 DesktopShell 场景
   */
  variant?: 'fixed' | 'stage';
  /** 是否显示 44px 光学折射参照细网格（默认 true） */
  grid?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function GlassWallpaper({
  variant = 'fixed',
  grid = true,
  className,
  style,
  children,
}: GlassWallpaperProps) {
  if (variant === 'stage') {
    const cls = [
      'lg-wallpaper-stage',
      grid ? '' : 'is-no-grid',
      className ?? '',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <div className={cls} style={style}>
        <div className="lg-wallpaper-stage-inner">{children}</div>
      </div>
    );
  }

  const cls = [
    'lg-wallpaper',
    grid ? '' : 'is-no-grid',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return <div className={cls} style={style} aria-hidden="true" />;
}
