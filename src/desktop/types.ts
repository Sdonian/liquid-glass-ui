import type { ReactNode } from 'react';

export type WorkspaceMode = 'fullscreen' | 'windowed';
export type SnapState = 'none' | 'left' | 'right' | 'maximized';
export type SnapLayoutId = 'split-2' | 'main-side' | 'main-stack' | 'grid-2x2' | 'cols-3' | 'center-focus';

export interface GlassAppItem {
  /** 应用唯一标识（无路由耦合） */
  id: string;
  label: string;
  /** 可选：窄屏/紧凑 Dock 下显示的短名称 */
  shortLabel?: string;
  icon: ReactNode;
  accent: string;
  group?: string;
  badge?: number | null;
  pinned?: boolean;
}

export interface SnapLayoutSlot {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SnapLayoutDef {
  id: SnapLayoutId;
  label: string;
  slots: SnapLayoutSlot[];
  fillOrder?: number[];
}

export type SnapPreviewZone =
  | { kind: 'edge'; zone: 'left' | 'right' | 'maximized' }
  | { kind: 'slot'; layoutId: SnapLayoutId; slotIndex: number }
  | null;

export interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WindowItem {
  id: string;
  rect: WindowRect;
  minimized: boolean;
  snap: SnapState;
  z: number;
}

export interface WmState {
  mode: WorkspaceMode;
  windows: Record<string, WindowItem>;
  order: string[];
  activeId: string | null;
}

export interface SnapAssistSession {
  layoutId: SnapLayoutId;
  filled: Record<number, string>;
  activeSlot: number;
}

export interface DockAutoHidePrefs {
  fullscreen: boolean;
  windowed: boolean;
}

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
