import { type HTMLAttributes, type ReactNode } from 'react';
import { GlassDepthProvider, useGlassDepth } from '../provider/LiquidGlassProvider';

export type GlassLevel = 'chrome' | 'surface' | 'popover' | 'solid';

export interface GlassSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  /** 材质档位：chrome（壳层）/ surface（内容玻璃）/ popover（高实度浮层）/ solid（100% 实底） */
  level?: GlassLevel;
  /** 强制保留磨砂（默认处于嵌套深度 > 0 时自动去模糊以保护帧率） */
  forceBlur?: boolean;
  children?: ReactNode;
}

export function GlassSurface({
  level = 'surface',
  forceBlur = false,
  className,
  children,
  ...rest
}: GlassSurfaceProps) {
  const depth = useGlassDepth();
  const isNested = !forceBlur && depth > 0 && level !== 'popover';
  const cls = [
    'lg-surface',
    `is-${level}`,
    isNested ? 'is-nested' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <GlassDepthProvider depth={depth + 1}>
      <div className={cls} {...rest}>
        {children}
      </div>
    </GlassDepthProvider>
  );
}

export interface GlassCardProps extends Omit<GlassSurfaceProps, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  extra?: ReactNode;
  bodyClassName?: string;
}

export function GlassCard({
  title,
  subtitle,
  extra,
  level = 'surface',
  className,
  bodyClassName,
  children,
  ...rest
}: GlassCardProps) {
  return (
    <GlassSurface level={level} className={`lg-card${className ? ` ${className}` : ''}`} {...rest}>
      {(title !== undefined || extra !== undefined) && (
        <div className="lg-card-head">
          <div>
            {title !== undefined && <h3 className="lg-card-title">{title}</h3>}
            {subtitle !== undefined && <div className="lg-card-sub">{subtitle}</div>}
          </div>
          {extra !== undefined && <div>{extra}</div>}
        </div>
      )}
      <div className={`lg-card-body${bodyClassName ? ` ${bodyClassName}` : ''}`}>{children}</div>
    </GlassSurface>
  );
}
