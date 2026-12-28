import './styles/index.css';

export {
  LiquidGlassProvider,
  GlassDepthProvider,
  useLiquidGlass,
  useGlassDepth,
  type GlassThemeMode,
  type ResolvedGlassTheme,
  type GlassRefractMode,
  type LiquidGlassContextValue,
  type LiquidGlassProviderProps,
} from './provider/LiquidGlassProvider';

export { useFocusTrap, type FocusTrapOptions } from './hooks/useFocusTrap';
export * from './icons/index';
export * from './primitives';
export * from './patterns';
export { Dock, type DockProps } from './desktop/Dock';
export { Launchpad, type LaunchpadProps, type LaunchpadGroup } from './desktop/Launchpad';
export { SnapLayoutsBar, type SnapLayoutsBarProps } from './desktop/SnapLayoutsBar';
export { MissionControl, type MissionControlProps } from './desktop/MissionControl';
export type { GlassAppItem, SnapLayoutId, SnapPreviewZone, WmState } from './desktop/types';
