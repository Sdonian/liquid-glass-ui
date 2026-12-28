/**
 * @sdonian/liquid-glass-ui 统一线性 SVG 图标集（24×24 viewBox，currentColor，零外部依赖）。
 * 整合了 Workbench 与 Simulator 两端设计图标，并按 6 大场景扩展常用图标。
 */
import type { ComponentType, CSSProperties, ReactElement, ReactNode, SVGProps } from 'react';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'ref'> {
  /** 图标宽高（像素，默认 16） */
  size?: number;
  /** 描边宽度（默认 1.9） */
  strokeWidth?: number;
  /** 部分图标支持实心填充态（如 IconStar / IconPin / IconBookmark / IconHeart） */
  filled?: boolean;
  className?: string;
  style?: CSSProperties;
}

export type IconComponent = ComponentType<IconProps>;

function Svg({
  size = 16,
  strokeWidth = 1.9,
  filled = false,
  className,
  style,
  children,
  ...rest
}: IconProps & { children: ReactNode }): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** 行内图标：嵌在句子开头或状态行里，与文字基线对齐并留 5px 间距 */
export function InlineIcon({
  icon: Icon,
  size = 14,
  className,
  style,
}: {
  icon: IconComponent;
  size?: number;
  className?: string;
  style?: CSSProperties;
}): ReactElement {
  return (
    <span
      className={className}
      style={{ display: 'inline-flex', verticalAlign: '-3px', marginRight: 5, ...style }}
      aria-hidden="true"
    >
      <Icon size={size} />
    </span>
  );
}

/* ============================================================================
 * 1. 导航与系统（Navigation & System）
 * ============================================================================ */

export const IconHome = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
    <path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </Svg>
);

export const IconDashboard = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </Svg>
);

export const IconGrid = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Svg>
);

export const IconMenu = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 6h16" />
    <path d="M4 12h16" />
    <path d="M4 18h16" />
  </Svg>
);

export const IconSearch = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </Svg>
);

export const IconSettings = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </Svg>
);

export const IconSliders = (p: IconProps) => (
  <Svg {...p}>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="2" y1="14" x2="6" y2="14" />
    <line x1="10" y1="8" x2="14" y2="8" />
    <line x1="18" y1="16" x2="22" y2="16" />
  </Svg>
);

export const IconSun = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </Svg>
);

export const IconMoon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </Svg>
);

export const IconBell = (p: IconProps) => (
  <Svg {...p}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </Svg>
);

export const IconUser = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Svg>
);

export const IconUsers = (p: IconProps) => (
  <Svg {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Svg>
);

export const IconLock = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Svg>
);

export const IconUnlock = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </Svg>
);

export const IconShield = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
  </Svg>
);

export const IconKey = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </Svg>
);

export const IconGlobe = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a15 15 0 0 1 4 9 15 15 0 0 1-4 9 15 15 0 0 1-4-9 15 15 0 0 1 4-9Z" />
  </Svg>
);

export const IconPower = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 2v10" />
    <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
  </Svg>
);

export const IconLogout = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </Svg>
);

export const IconLogin = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
    <polyline points="10 17 15 12 10 7" />
    <line x1="15" y1="12" x2="3" y2="12" />
  </Svg>
);

export const IconBook = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
  </Svg>
);

export const IconCompass = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </Svg>
);

/* ============================================================================
 * 2. 方向与箭头（Arrows & Chevrons）
 * ============================================================================ */

export const IconChevronUp = (p: IconProps) => (
  <Svg size={14} {...p}>
    <polyline points="6 15 12 9 18 15" />
  </Svg>
);

export const IconChevronDown = (p: IconProps) => (
  <Svg size={14} {...p}>
    <polyline points="6 9 12 15 18 9" />
  </Svg>
);

export const IconChevronLeft = (p: IconProps) => (
  <Svg size={14} {...p}>
    <polyline points="15 6 9 12 15 18" />
  </Svg>
);

export const IconChevronRight = (p: IconProps) => (
  <Svg size={14} {...p}>
    <polyline points="9 6 15 12 9 18" />
  </Svg>
);

export const IconArrowUp = (p: IconProps) => (
  <Svg {...p}>
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </Svg>
);

export const IconArrowDown = (p: IconProps) => (
  <Svg {...p}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <polyline points="19 12 12 19 5 12" />
  </Svg>
);

export const IconArrowLeft = (p: IconProps) => (
  <Svg {...p}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </Svg>
);

export const IconArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </Svg>
);

export const IconSort = (p: IconProps) => (
  <Svg size={14} {...p}>
    <polyline points="8 9 12 5 16 9" />
    <polyline points="8 15 12 19 16 15" />
  </Svg>
);

export const IconExternalLink = (p: IconProps) => (
  <Svg {...p}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
  </Svg>
);

export const IconExpand = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 3h6v6" />
    <path d="m21 3-7 7" />
    <path d="M9 21H3v-6" />
    <path d="m3 21 7-7" />
  </Svg>
);

export const IconMinimize = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 14h6v6" />
    <path d="M20 10h-6V4" />
    <path d="m14 10 7-7" />
    <path d="m3 21 7-7" />
  </Svg>
);

/* ============================================================================
 * 3. 常用操作（Actions）
 * ============================================================================ */

export const IconPlus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </Svg>
);

export const IconMinus = (p: IconProps) => (
  <Svg {...p}>
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);

export const IconClose = (p: IconProps) => (
  <Svg {...p}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Svg>
);

/** IconClose 别名（兼容 workbench 命名） */
export const IconX = IconClose;

export const IconCheck = (p: IconProps) => (
  <Svg {...p}>
    <polyline points="20 6 9 17 4 12" />
  </Svg>
);

export const IconPencil = (p: IconProps) => (
  <Svg {...p}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </Svg>
);

export const IconEdit = (p: IconProps) => (
  <Svg {...p}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z" />
  </Svg>
);

export const IconTrash = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </Svg>
);

export const IconEraser = (p: IconProps) => (
  <Svg {...p}>
    <path d="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21" />
    <path d="M22 21H7" />
    <path d="m5 11 8 8" />
  </Svg>
);

export const IconCopy = (p: IconProps) => (
  <Svg {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Svg>
);

export const IconDownload = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5" />
    <path d="M12 15V3" />
  </Svg>
);

export const IconUpload = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </Svg>
);

export const IconRefresh = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
  </Svg>
);

export const IconSync = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </Svg>
);

export const IconFilter = (p: IconProps) => (
  <Svg {...p}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </Svg>
);

export const IconSave = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </Svg>
);

export const IconPlay = (p: IconProps) => (
  <Svg {...p}>
    <polygon points="6 4 20 12 6 20 6 4" />
  </Svg>
);

export const IconPause = (p: IconProps) => (
  <Svg {...p}>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </Svg>
);

export const IconStop = (p: IconProps) => (
  <Svg filled {...p}>
    <rect x="6" y="6" width="12" height="12" rx="1.5" />
  </Svg>
);

export const IconEye = (p: IconProps) => (
  <Svg {...p}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const IconEyeOff = (p: IconProps) => (
  <Svg {...p}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </Svg>
);

export const IconPin = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1Z" />
  </Svg>
);

export const IconLink = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </Svg>
);

export const IconShare = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </Svg>
);

export const IconSend = (p: IconProps) => (
  <Svg {...p}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </Svg>
);

export const IconMore = (p: IconProps) => (
  <Svg filled {...p}>
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
  </Svg>
);

export const IconMoreVertical = (p: IconProps) => (
  <Svg filled {...p}>
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </Svg>
);

/* ============================================================================
 * 4. 状态与反馈（Status & Feedback）
 * ============================================================================ */

export const IconInfo = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="11" x2="12" y2="16" />
    <circle cx="12" cy="7.8" r="0.6" fill="currentColor" stroke="none" />
  </Svg>
);

export const IconAlert = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="8" x2="12" y2="12.5" />
    <circle cx="12" cy="16.2" r="0.6" fill="currentColor" stroke="none" />
  </Svg>
);

/** IconAlert 别名（兼容 workbench 命名） */
export const IconAlertCircle = IconAlert;

export const IconAlertTriangle = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </Svg>
);

export const IconCheckCircle = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);

export const IconXCircle = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </Svg>
);

export const IconHelpCircle = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </Svg>
);

export const IconStar = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95L12 2.5Z" />
  </Svg>
);

export const IconHeart = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
  </Svg>
);

export const IconBookmark = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
  </Svg>
);

export const IconSparkles = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
    <path d="M19 3v3M20.5 4.5h-3M5 17v3M6.5 18.5h-3" />
  </Svg>
);

export const IconClock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
);

export const IconCalendar = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Svg>
);

export const IconTag = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </Svg>
);

export const IconFlag = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1Z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </Svg>
);

export const IconLightbulb = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 18h6" />
    <path d="M10 22h4" />
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5.76.76 1.23 1.52 1.41 2.5" />
  </Svg>
);

/* ============================================================================
 * 5. 数据、运维与开发（Data, Ops & Dev）
 * ============================================================================ */

export const IconBolt = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13 2 4.5 13.5H11L9.5 22 19.5 10.5H13L13 2Z" />
  </Svg>
);

/** IconBolt 别名（兼容 workbench 命名） */
export const IconZap = IconBolt;

export const IconActivity = (p: IconProps) => (
  <Svg {...p}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </Svg>
);

export const IconWaterfall = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 6h7" />
    <path d="M8 12h9" />
    <path d="M13 18h7" />
  </Svg>
);

export const IconGauge = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12 14 3.5-3.5" />
    <path d="M3.34 19a10 10 0 1 1 17.32 0Z" />
  </Svg>
);

export const IconTrendingUp = (p: IconProps) => (
  <Svg {...p}>
    <path d="M22 7l-8.5 8.5-5-5L2 17" />
    <path d="M16 7h6v6" />
  </Svg>
);

export const IconBarChart = (p: IconProps) => (
  <Svg {...p}>
    <path d="M8 17v-4" />
    <path d="M12 17V9" />
    <path d="M16 17v-7" />
    <path d="M3 3v16a2 2 0 0 0 2 2h16" />
  </Svg>
);

export const IconPieChart = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10Z" />
  </Svg>
);

export const IconDatabase = (p: IconProps) => (
  <Svg {...p}>
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
    <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
  </Svg>
);

export const IconServer = (p: IconProps) => (
  <Svg {...p}>
    <rect x="2" y="2" width="20" height="8" rx="2" />
    <rect x="2" y="14" width="20" height="8" rx="2" />
    <path d="M6 6h.01M6 18h.01" />
  </Svg>
);

export const IconCpu = (p: IconProps) => (
  <Svg {...p}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
  </Svg>
);

export const IconHardDrive = (p: IconProps) => (
  <Svg {...p}>
    <path d="M22 12H2" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" />
    <path d="M6 16h.01M10 16h.01" />
  </Svg>
);

export const IconCloud = (p: IconProps) => (
  <Svg {...p}>
    <path d="M17.5 19a4.5 4.5 0 1 0-.44-8.98 6 6 0 1 0-11.04 3.1" />
    <path d="M17.5 19H7a2 2 0 1 1 .4-3.96A4.5 4.5 0 0 1 17.5 19Z" />
  </Svg>
);

export const IconWifi = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
    <line x1="12" y1="20" x2="12.01" y2="20" />
  </Svg>
);

export const IconWifiOff = (p: IconProps) => (
  <Svg {...p}>
    <path d="m2 2 20 20" />
    <path d="M5 12.7a10 10 0 0 1 3.2-2.1" />
    <path d="M9.9 5.4A10 10 0 0 1 19 11.3" />
    <path d="M16.2 12.4a5 5 0 0 1 .3 3.6" />
    <path d="M12 20h.01" />
  </Svg>
);

export const IconTerminal = (p: IconProps) => (
  <Svg {...p}>
    <path d="m4 17 6-6-6-6" />
    <path d="M12 19h8" />
  </Svg>
);

export const IconCode = (p: IconProps) => (
  <Svg {...p}>
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </Svg>
);

export const IconGit = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M2 12h6.8" />
    <path d="M15.2 12H22" />
  </Svg>
);

export const IconBug = (p: IconProps) => (
  <Svg {...p}>
    <rect x="8" y="6" width="8" height="14" rx="4" />
    <path d="m19 7-3 2" />
    <path d="m5 7 3 2" />
    <path d="m19 19-3-2" />
    <path d="m5 19 3-2" />
    <path d="M20 13h-4" />
    <path d="M4 13h4" />
    <path d="m10 4 1 2" />
    <path d="m14 4-1 2" />
  </Svg>
);

export const IconWrench = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
  </Svg>
);

export const IconBot = (p: IconProps) => (
  <Svg {...p}>
    <rect x="4" y="10" width="16" height="10" rx="2" />
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v3" />
    <path d="M9 15h.01" />
    <path d="M15 15h.01" />
  </Svg>
);

export const IconRocket = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </Svg>
);

export const IconPackage = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </Svg>
);

export const IconLayers = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </Svg>
);

export const IconQr = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 14h.01M17.5 14h.01M21 14h.01" />
    <path d="M14 17.5h.01M21 17.5h.01" />
    <path d="M14 21h.01M17.5 21h.01M21 21h.01" />
  </Svg>
);

/* ============================================================================
 * 6. 文档、办公与沟通（Files, Docs & Media）
 * ============================================================================ */

export const IconFile = (p: IconProps) => (
  <Svg {...p}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M15 2v5h5" />
  </Svg>
);

export const IconLogs = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8M8 17h5" />
  </Svg>
);

/** IconLogs 别名 */
export const IconFileText = IconLogs;

export const IconFolder = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  </Svg>
);

export const IconClipboard = (p: IconProps) => (
  <Svg {...p}>
    <rect x="8" y="2" width="8" height="4" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" />
  </Svg>
);

export const IconListChecks = (p: IconProps) => (
  <Svg {...p}>
    <path d="m3 17 2 2 4-4" />
    <path d="m3 7 2 2 4-4" />
    <path d="M13 6h8M13 12h8M13 18h8" />
  </Svg>
);

export const IconStickyNote = (p: IconProps) => (
  <Svg {...p}>
    <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11l5-5V5a2 2 0 0 0-2-2Z" />
    <path d="M15 21v-4a2 2 0 0 1 2-2h4" />
    <path d="M7 8h10M7 12h6" />
  </Svg>
);

export const IconPenTool = (p: IconProps) => (
  <Svg {...p}>
    <path d="m12 19 7-7 3 3-7 7-3-3Z" />
    <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z" />
    <path d="m2 2 7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </Svg>
);

export const IconMail = (p: IconProps) => (
  <Svg {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-10 5L2 7" />
  </Svg>
);

export const IconInbox = (p: IconProps) => (
  <Svg {...p}>
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" />
  </Svg>
);

export const IconMessage = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
  </Svg>
);

export const IconCamera = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
    <circle cx="12" cy="13" r="3" />
  </Svg>
);

export const IconImage = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </Svg>
);

export const IconMonitor = (p: IconProps) => (
  <Svg {...p}>
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </Svg>
);

export const IconSmartphone = (p: IconProps) => (
  <Svg {...p}>
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </Svg>
);

export const IconMapPin = (p: IconProps) => (
  <Svg {...p}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Svg>
);

/* ============================================================================
 * 图标分类元数据（供文档图标库、图标选择器直接消费）
 * ============================================================================ */

export type IconCategoryKey = 'navigation' | 'arrows' | 'actions' | 'status' | 'ops' | 'docs';

export interface IconCatalogEntry {
  name: string;
  category: IconCategoryKey;
  keywords: string;
  component: IconComponent;
}

export const ICON_CATEGORIES: { key: IconCategoryKey; label: string }[] = [
  { key: 'navigation', label: '导航与系统' },
  { key: 'arrows', label: '方向与箭头' },
  { key: 'actions', label: '常用操作' },
  { key: 'status', label: '状态与反馈' },
  { key: 'ops', label: '数据与运维' },
  { key: 'docs', label: '文档与沟通' },
];

export const ICON_CATALOG: IconCatalogEntry[] = [
  // 导航与系统
  { name: 'IconHome', category: 'navigation', keywords: '首页 主页 home', component: IconHome },
  { name: 'IconDashboard', category: 'navigation', keywords: '总览 仪表盘 大屏 dashboard', component: IconDashboard },
  { name: 'IconGrid', category: 'navigation', keywords: '网格 应用 列表 grid apps', component: IconGrid },
  { name: 'IconMenu', category: 'navigation', keywords: '菜单 导航 menu', component: IconMenu },
  { name: 'IconSearch', category: 'navigation', keywords: '搜索 查找 search', component: IconSearch },
  { name: 'IconSettings', category: 'navigation', keywords: '设置 配置 齿轮 settings config', component: IconSettings },
  { name: 'IconSliders', category: 'navigation', keywords: '调节 参数 滑块 sliders', component: IconSliders },
  { name: 'IconSun', category: 'navigation', keywords: '亮色 太阳 主题 sun light', component: IconSun },
  { name: 'IconMoon', category: 'navigation', keywords: '暗色 月亮 主题 moon dark', component: IconMoon },
  { name: 'IconBell', category: 'navigation', keywords: '通知 铃铛 告警 bell notification', component: IconBell },
  { name: 'IconUser', category: 'navigation', keywords: '用户 个人 账号 user profile', component: IconUser },
  { name: 'IconUsers', category: 'navigation', keywords: '团队 成员 用户组 users team', component: IconUsers },
  { name: 'IconLock', category: 'navigation', keywords: '锁定 安全 密码 lock security', component: IconLock },
  { name: 'IconUnlock', category: 'navigation', keywords: '解锁 开放 unlock', component: IconUnlock },
  { name: 'IconShield', category: 'navigation', keywords: '防护 盾牌 权限 shield', component: IconShield },
  { name: 'IconKey', category: 'navigation', keywords: '密钥 令牌 key token', component: IconKey },
  { name: 'IconGlobe', category: 'navigation', keywords: '网站 全球 网络 globe web', component: IconGlobe },
  { name: 'IconPower', category: 'navigation', keywords: '电源 开关 启停 power', component: IconPower },
  { name: 'IconLogout', category: 'navigation', keywords: '退出 注销 logout', component: IconLogout },
  { name: 'IconLogin', category: 'navigation', keywords: '登录 进入 login', component: IconLogin },
  { name: 'IconBook', category: 'navigation', keywords: '文档 说明书 手册 技能库 book manual', component: IconBook },
  { name: 'IconCompass', category: 'navigation', keywords: '探索 指南针 导航 compass', component: IconCompass },

  // 方向与箭头
  { name: 'IconChevronUp', category: 'arrows', keywords: '向上 收起 chevron up', component: IconChevronUp },
  { name: 'IconChevronDown', category: 'arrows', keywords: '向下 展开 chevron down', component: IconChevronDown },
  { name: 'IconChevronLeft', category: 'arrows', keywords: '向左 上一页 chevron left', component: IconChevronLeft },
  { name: 'IconChevronRight', category: 'arrows', keywords: '向右 下一页 chevron right', component: IconChevronRight },
  { name: 'IconArrowUp', category: 'arrows', keywords: '上箭头 置顶 arrow up', component: IconArrowUp },
  { name: 'IconArrowDown', category: 'arrows', keywords: '下箭头 置底 arrow down', component: IconArrowDown },
  { name: 'IconArrowLeft', category: 'arrows', keywords: '左箭头 返回 arrow left', component: IconArrowLeft },
  { name: 'IconArrowRight', category: 'arrows', keywords: '右箭头 前进 arrow right', component: IconArrowRight },
  { name: 'IconSort', category: 'arrows', keywords: '排序 升降序 sort', component: IconSort },
  { name: 'IconExternalLink', category: 'arrows', keywords: '外链 跳转 新窗口 external link', component: IconExternalLink },
  { name: 'IconExpand', category: 'arrows', keywords: '全屏 放大 展开 expand maximize', component: IconExpand },
  { name: 'IconMinimize', category: 'arrows', keywords: '缩小 还原 minimize', component: IconMinimize },

  // 常用操作
  { name: 'IconPlus', category: 'actions', keywords: '新增 添加 加号 plus add', component: IconPlus },
  { name: 'IconMinus', category: 'actions', keywords: '减少 减号 minus', component: IconMinus },
  { name: 'IconClose', category: 'actions', keywords: '关闭 删除 取消 close x', component: IconClose },
  { name: 'IconCheck', category: 'actions', keywords: '确认 勾选 完成 check', component: IconCheck },
  { name: 'IconPencil', category: 'actions', keywords: '铅笔 修改 撰写 pencil', component: IconPencil },
  { name: 'IconEdit', category: 'actions', keywords: '编辑 修改 edit', component: IconEdit },
  { name: 'IconTrash', category: 'actions', keywords: '删除 回收站 trash delete', component: IconTrash },
  { name: 'IconEraser', category: 'actions', keywords: '清空 橡皮擦 eraser clear', component: IconEraser },
  { name: 'IconCopy', category: 'actions', keywords: '复制 拷贝 copy', component: IconCopy },
  { name: 'IconDownload', category: 'actions', keywords: '下载 导出 download export', component: IconDownload },
  { name: 'IconUpload', category: 'actions', keywords: '上传 导入 upload import', component: IconUpload },
  { name: 'IconRefresh', category: 'actions', keywords: '刷新 重载 refresh reload', component: IconRefresh },
  { name: 'IconSync', category: 'actions', keywords: '同步 双向 sync', component: IconSync },
  { name: 'IconFilter', category: 'actions', keywords: '筛选 过滤 filter', component: IconFilter },
  { name: 'IconSave', category: 'actions', keywords: '保存 存储 save', component: IconSave },
  { name: 'IconPlay', category: 'actions', keywords: '运行 播放 开始 play run', component: IconPlay },
  { name: 'IconPause', category: 'actions', keywords: '暂停 pause', component: IconPause },
  { name: 'IconStop', category: 'actions', keywords: '停止 中断 stop', component: IconStop },
  { name: 'IconEye', category: 'actions', keywords: '查看 显示 预览 eye view', component: IconEye },
  { name: 'IconEyeOff', category: 'actions', keywords: '隐藏 密文 eye off hide', component: IconEyeOff },
  { name: 'IconPin', category: 'actions', keywords: '固定 置顶 钉住 pin', component: IconPin },
  { name: 'IconLink', category: 'actions', keywords: '链接 关联 渠道 link', component: IconLink },
  { name: 'IconShare', category: 'actions', keywords: '分享 转发 share', component: IconShare },
  { name: 'IconSend', category: 'actions', keywords: '发送 提交 send', component: IconSend },
  { name: 'IconMore', category: 'actions', keywords: '更多 横向三点 more', component: IconMore },
  { name: 'IconMoreVertical', category: 'actions', keywords: '更多 纵向三点 more vertical', component: IconMoreVertical },

  // 状态与反馈
  { name: 'IconInfo', category: 'status', keywords: '信息 提示 说明 info', component: IconInfo },
  { name: 'IconAlert', category: 'status', keywords: '提醒 感叹号 异常 alert', component: IconAlert },
  { name: 'IconAlertTriangle', category: 'status', keywords: '警告 故障 风险 warning triangle', component: IconAlertTriangle },
  { name: 'IconCheckCircle', category: 'status', keywords: '成功 通过 正常 success ok', component: IconCheckCircle },
  { name: 'IconXCircle', category: 'status', keywords: '错误 失败 拒绝 error fail', component: IconXCircle },
  { name: 'IconHelpCircle', category: 'status', keywords: '帮助 疑问 help', component: IconHelpCircle },
  { name: 'IconStar', category: 'status', keywords: '星标 收藏 评分 star', component: IconStar },
  { name: 'IconHeart', category: 'status', keywords: '喜欢 点赞 关注 heart', component: IconHeart },
  { name: 'IconBookmark', category: 'status', keywords: '书签 收藏 bookmark', component: IconBookmark },
  { name: 'IconSparkles', category: 'status', keywords: 'AI 智能 亮点 推荐 sparkles', component: IconSparkles },
  { name: 'IconClock', category: 'status', keywords: '时间 考勤 历史 clock time', component: IconClock },
  { name: 'IconCalendar', category: 'status', keywords: '日历 日期 计划 calendar date', component: IconCalendar },
  { name: 'IconTag', category: 'status', keywords: '标签 分类 tag label', component: IconTag },
  { name: 'IconFlag', category: 'status', keywords: '标记 里程碑 flag', component: IconFlag },
  { name: 'IconLightbulb', category: 'status', keywords: '灵感 建议 提示 lightbulb tip', component: IconLightbulb },

  // 数据与运维
  { name: 'IconBolt', category: 'ops', keywords: '闪电 充电 实时 能量 bolt zap', component: IconBolt },
  { name: 'IconActivity', category: 'ops', keywords: '监控 心跳 曲线 统计 activity pulse', component: IconActivity },
  { name: 'IconWaterfall', category: 'ops', keywords: '调用链 瀑布图 链路追踪 waterfall trace', component: IconWaterfall },
  { name: 'IconGauge', category: 'ops', keywords: '性能 仪表盘 压测 gauge perf', component: IconGauge },
  { name: 'IconTrendingUp', category: 'ops', keywords: '趋势 增长 折线图 trending chart', component: IconTrendingUp },
  { name: 'IconBarChart', category: 'ops', keywords: '柱状图 统计 报表 bar chart', component: IconBarChart },
  { name: 'IconPieChart', category: 'ops', keywords: '饼图 占比 分析 pie chart', component: IconPieChart },
  { name: 'IconDatabase', category: 'ops', keywords: '数据库 数据管理 造数 database', component: IconDatabase },
  { name: 'IconServer', category: 'ops', keywords: '服务器 节点 实例 server', component: IconServer },
  { name: 'IconCpu', category: 'ops', keywords: '处理器 算力 芯片 cpu', component: IconCpu },
  { name: 'IconHardDrive', category: 'ops', keywords: '磁盘 存储 硬盘 disk drive', component: IconHardDrive },
  { name: 'IconCloud', category: 'ops', keywords: '云端 同步 存储 cloud', component: IconCloud },
  { name: 'IconWifi', category: 'ops', keywords: '网络 在线 连接 wifi', component: IconWifi },
  { name: 'IconWifiOff', category: 'ops', keywords: '断网 离线 wifi off', component: IconWifiOff },
  { name: 'IconTerminal', category: 'ops', keywords: '终端 命令行 脚本 terminal cli', component: IconTerminal },
  { name: 'IconCode', category: 'ops', keywords: '代码 源码 协议 code', component: IconCode },
  { name: 'IconGit', category: 'ops', keywords: '分支 提交 版本 git', component: IconGit },
  { name: 'IconBug', category: 'ops', keywords: '调试 缺陷 故障 bug debug', component: IconBug },
  { name: 'IconWrench', category: 'ops', keywords: '工具 维修 运维 wrench tool', component: IconWrench },
  { name: 'IconBot', category: 'ops', keywords: '机器人 助手 Agent bot ai', component: IconBot },
  { name: 'IconRocket', category: 'ops', keywords: '发布 上线 加速 rocket release', component: IconRocket },
  { name: 'IconPackage', category: 'ops', keywords: '资源包 分发 产物 package', component: IconPackage },
  { name: 'IconLayers', category: 'ops', keywords: '层级 架构 知识库 layers', component: IconLayers },
  { name: 'IconQr', category: 'ops', keywords: '二维码 扫码 qr', component: IconQr },

  // 文档与沟通
  { name: 'IconFile', category: 'docs', keywords: '文件 文档 file', component: IconFile },
  { name: 'IconLogs', category: 'docs', keywords: '日志 文本 记录 logs filetext', component: IconLogs },
  { name: 'IconFolder', category: 'docs', keywords: '文件夹 目录 folder', component: IconFolder },
  { name: 'IconClipboard', category: 'docs', keywords: '剪贴板 清单 报告 clipboard', component: IconClipboard },
  { name: 'IconListChecks', category: 'docs', keywords: '任务 看板 待办 checklist tasks', component: IconListChecks },
  { name: 'IconStickyNote', category: 'docs', keywords: '便签 笔记 备忘 note', component: IconStickyNote },
  { name: 'IconPenTool', category: 'docs', keywords: '设计 绘图 钢笔 pen', component: IconPenTool },
  { name: 'IconMail', category: 'docs', keywords: '邮件 邮箱 mail email', component: IconMail },
  { name: 'IconInbox', category: 'docs', keywords: '收件箱 消息盒 inbox', component: IconInbox },
  { name: 'IconMessage', category: 'docs', keywords: '消息 评论 对话 message chat', component: IconMessage },
  { name: 'IconCamera', category: 'docs', keywords: '截图 拍照 相机 camera', component: IconCamera },
  { name: 'IconImage', category: 'docs', keywords: '图片 照片 image photo', component: IconImage },
  { name: 'IconMonitor', category: 'docs', keywords: '桌面 显示器 终端 monitor', component: IconMonitor },
  { name: 'IconSmartphone', category: 'docs', keywords: '手机 移动端 smartphone', component: IconSmartphone },
  { name: 'IconMapPin', category: 'docs', keywords: '位置 坐标 地图 location pin', component: IconMapPin },
];
