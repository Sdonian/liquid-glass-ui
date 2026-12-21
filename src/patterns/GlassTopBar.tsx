import type { CSSProperties, ReactNode } from 'react';

export type TopBarPosition = 'inline' | 'sticky' | 'fixed';

export interface GlassTopBarSlotClassNames {
  left?: string;
  center?: string;
  right?: string;
}

export interface GlassTopBarProps {
  /** 左侧品牌或标题区域 */
  left?: ReactNode;
  /** 居中区域（推荐放置 SpotlightSearch 或状态胶囊） */
  center?: ReactNode;
  /** 右侧操作按钮区 */
  right?: ReactNode;
  /** 定位模式：inline（流式嵌入）/ sticky（吸顶）/ fixed（全视口悬浮） */
  position?: TopBarPosition;
  /** 可选：为左/中/右插槽容器附加额外 className */
  slotClassNames?: GlassTopBarSlotClassNames;
  className?: string;
  style?: CSSProperties;
}

export function GlassTopBar({
  left,
  center,
  right,
  position = 'inline',
  slotClassNames,
  className,
  style,
}: GlassTopBarProps) {
  const cls = [
    'lg-topbar',
    position !== 'fixed' ? `is-${position}` : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={cls} style={style}>
      <div className={`lg-topbar-left${slotClassNames?.left ? ` ${slotClassNames.left}` : ''}`}>{left}</div>
      <div className={`lg-topbar-center${slotClassNames?.center ? ` ${slotClassNames.center}` : ''}`}>{center}</div>
      <div className={`lg-topbar-right${slotClassNames?.right ? ` ${slotClassNames.right}` : ''}`}>{right}</div>
    </header>
  );
}
