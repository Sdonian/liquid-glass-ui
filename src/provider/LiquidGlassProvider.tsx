import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { ToastHost } from '../primitives/Toast';
import { NotificationHost } from '../primitives/Notification';

export type GlassThemeMode = 'light' | 'dark' | 'system';
export type ResolvedGlassTheme = 'light' | 'dark';
export type GlassRefractMode = 'auto' | 'on' | 'off';

export interface LiquidGlassContextValue {
  theme: GlassThemeMode;
  resolvedTheme: ResolvedGlassTheme;
  setTheme: (next: GlassThemeMode) => void;
  toggleTheme: () => void;
  refract: GlassRefractMode;
  refractActive: boolean;
}

const LiquidGlassContext = createContext<LiquidGlassContextValue | null>(null);

/** 嵌套玻璃深度上下文：在已有玻璃表面或实底窗口内部自动跳过二层 backdrop-filter，杜绝多层合成掉帧 */
const GlassDepthContext = createContext<number>(0);

export function useGlassDepth(): number {
  return useContext(GlassDepthContext);
}

export function GlassDepthProvider({ depth, children }: { depth: number; children: ReactNode }) {
  return <GlassDepthContext.Provider value={depth}>{children}</GlassDepthContext.Provider>;
}

export function useLiquidGlass(): LiquidGlassContextValue {
  const ctx = useContext(LiquidGlassContext);
  if (!ctx) {
    throw new Error('useLiquidGlass() 必须在 <LiquidGlassProvider> 内调用');
  }
  return ctx;
}

function getSystemTheme(): ResolvedGlassTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export interface LiquidGlassProviderProps {
  /** 主题模式：light / dark / system（受控或非受控） */
  theme?: GlassThemeMode;
  defaultTheme?: GlassThemeMode;
  onThemeChange?: (theme: GlassThemeMode) => void;
  /** 品牌主色种子（例如 #0284c7 / #7c3aed） */
  accent?: string;
  /** SVG 光学折射开关：auto（默认，减弱动态效果时自动降级）/ on / off */
  refract?: GlassRefractMode;
  /** 是否自动挂载全局 Toast 容器（默认 true） */
  withToastHost?: boolean;
  /** 是否自动挂载全局 Notification 通知容器（默认 true） */
  withNotificationHost?: boolean;
  /** 全局 Notification 通知容器位置（默认 'top-right'） */
  notificationPlacement?: 'top-right' | 'bottom-right';
  /** 是否将解析后的 light/dark 主题同步到 <meta name="color-scheme">（默认 true） */
  syncColorSchemeMeta?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function LiquidGlassProvider({
  theme: controlledTheme,
  defaultTheme = 'light',
  onThemeChange,
  accent,
  refract = 'auto',
  withToastHost = true,
  withNotificationHost = true,
  notificationPlacement = 'top-right',
  syncColorSchemeMeta = true,
  className,
  style,
  children,
}: LiquidGlassProviderProps) {
  const [innerTheme, setInnerTheme] = useState<GlassThemeMode>(defaultTheme);
  const [sysTheme, setSysTheme] = useState<ResolvedGlassTheme>(getSystemTheme);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onDark = () => setSysTheme(darkMq.matches ? 'dark' : 'light');
    const onMotion = () => setReducedMotion(motionMq.matches);
    darkMq.addEventListener('change', onDark);
    motionMq.addEventListener('change', onMotion);
    return () => {
      darkMq.removeEventListener('change', onDark);
      motionMq.removeEventListener('change', onMotion);
    };
  }, []);

  const theme = controlledTheme ?? innerTheme;
  const resolvedTheme: ResolvedGlassTheme = theme === 'system' ? sysTheme : theme;

  useEffect(() => {
    if (!syncColorSchemeMeta || typeof document === 'undefined') return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'color-scheme';
      document.head.appendChild(meta);
    }
    meta.content = resolvedTheme;
  }, [syncColorSchemeMeta, resolvedTheme]);

  const setTheme = useCallback(
    (next: GlassThemeMode) => {
      if (controlledTheme === undefined) setInnerTheme(next);
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange],
  );

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  const refractActive = refract === 'on' || (refract === 'auto' && !reducedMotion);

  const ctxValue = useMemo<LiquidGlassContextValue>(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme, refract, refractActive }),
    [theme, resolvedTheme, setTheme, toggleTheme, refract, refractActive],
  );

  const mergedStyle = useMemo<CSSProperties | undefined>(() => {
    if (!accent && !style) return undefined;
    return {
      ...(accent
        ? ({
            '--lg-accent-solid': accent,
            '--lg-accent-border': accent,
            '--lg-grad-main': `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 78%, #000))`,
          } as CSSProperties)
        : null),
      ...style,
    };
  }, [accent, style]);

  return (
    <LiquidGlassContext.Provider value={ctxValue}>
      <div
        className={`lg-root${className ? ` ${className}` : ''}`}
        data-lg-theme={resolvedTheme}
        data-lg-refract={refractActive ? 'on' : 'off'}
        style={mergedStyle}
      >
        {refractActive && (
          <svg className="lg-refract-defs" width="0" height="0" aria-hidden="true" focusable="false">
            <defs>
              <filter id="lg-refract-filter" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
                <feTurbulence type="fractalNoise" baseFrequency="0.016 0.022" numOctaves="2" seed="3" result="noise" />
                <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
                <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="34" xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
          </svg>
        )}
        {children}
        {withToastHost && <ToastHost />}
        {withNotificationHost && <NotificationHost placement={notificationPlacement} />}
      </div>
    </LiquidGlassContext.Provider>
  );
}
