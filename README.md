# @sdonian/liquid-glass-ui

[![npm version](https://img.shields.io/npm/v/@sdonian/liquid-glass-ui.svg)](https://www.npmjs.com/package/@sdonian/liquid-glass-ui)

一套 **macOS Tahoe + Windows 11 Snap** 风格的独立 React 液态玻璃组件库与多窗口桌面套件（对标 Ant Design 使用体验），零业务耦合、零路由框架绑定、CSS `@layer` 严格隔离，开箱即用。

- **在线文档与实时预览**：https://sdonian.github.io/liquid-glass-ui/
- **npm 包地址**：https://www.npmjs.com/package/@sdonian/liquid-glass-ui

## 核心特性

- **双入口按需引入**：
  - `@sdonian/liquid-glass-ui`：`<LiquidGlassProvider>` + 基础组件（`GlassSurface`、`GlassCard`、`Button`、`IconButton`、`Tag`、`Badge`、`Input`、`SearchInput`、`Switch`、`Segmented`、`Tabs`、`Modal`、`Drawer`、`Banner`、`Empty`、`StatCard`、`Progress`、`ScrollDock`、`toast`）。
  - `@sdonian/liquid-glass-ui/desktop`：多窗口桌面 OS 套件（`DesktopShell`、`WindowFrame`、`Dock`、`SnapLayoutsBar`、`SnapAssistOverlay`、`MissionControl`、`Launchpad`、纯函数 `windowManager`）。
- **自动嵌套去模糊（`GlassDepthContext`）**：在玻璃容器或实底多窗口内部自动禁用二层 `backdrop-filter`，避免多层合成掉帧。
- **完整无障碍与样式门禁**：内置 `:focus-visible`、原生 `<dialog>`、焦点陷阱 `useFocusTrap`、`prefers-reduced-transparency` / `prefers-reduced-motion` / `forced-colors` 完整回退，以及 `scripts/style-guard.mjs` 静态检查。
- **CSS `@layer` 隔离**：声明 `@layer lg-tokens, lg-base, lg-components, lg-wm, lg-a11y;`，不污染宿主全局样式。

## 快速上手

```tsx
import '@sdonian/liquid-glass-ui/styles.css';
import { LiquidGlassProvider, GlassCard, Button, toast } from '@sdonian/liquid-glass-ui';
import { DesktopShell, type GlassAppItem } from '@sdonian/liquid-glass-ui/desktop';

const apps: GlassAppItem[] = [
  { id: 'home', label: '概览', icon: '◫', accent: '#0284c7', pinned: true },
  { id: 'tasks', label: '任务', icon: '✓', accent: '#2563eb', pinned: true },
];

export function App() {
  return (
    <LiquidGlassProvider defaultTheme="light" accent="#0284c7" refract="auto">
      <DesktopShell
        apps={apps}
        defaultMode="windowed"
        renderApp={(id) => (
          <GlassCard title={id}>
            <Button variant="primary" onClick={() => toast.success('已保存')}>保存</Button>
          </GlassCard>
        )}
      />
    </LiquidGlassProvider>
  );
}
```

## `<LiquidGlassProvider>` 配置项

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `theme` / `defaultTheme` | `'light' \| 'dark' \| 'system'` | `'light'` | 受控或非受控明暗主题 |
| `accent` | `string` | `'#0284c7'` | 品牌主色种子，自动派生主按钮与高亮色 |
| `refract` | `'auto' \| 'on' \| 'off'` | `'auto'` | SVG 光学折射开关（`auto` 在减弱动态效果时自动降级为纯 blur） |
| `withToastHost` | `boolean` | `true` | 是否自动挂载全局 `ToastHost` |

## 本地构建与样式门禁

```powershell
cd D:\companyProject\workbench\packages\liquid-glass-ui
pnpm install
pnpm check:style
pnpm build
```
