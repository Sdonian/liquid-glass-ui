---
pageType: home

hero:
  name: Liquid Glass UI
  text: 液态玻璃组件库与多窗口桌面套件
  tagline: macOS Tahoe 光学玻璃质感 × Windows 11 快速排版体验。零路由耦合、CSS @layer 严格隔离，像 Ant Design 一样开箱即用。
  actions:
    - theme: brand
      text: 快速上手
      link: /guide/getting-started
    - theme: alt
      text: 体验多窗口桌面 Demo
      link: /desktop/desktop-shell

features:
  - title: 四档玻璃材质 + 自动嵌套去模糊
    details: 内置 GlassDepthContext 深度感知，玻璃容器或实底多窗口内部自动关闭二层 backdrop-filter，兼顾透亮观感与 60fps 帧率。
    icon: 🫧
  - title: 多窗口桌面 OS 套件
    details: 内置拖拽/八向缩放窗口、Aero Snap、6 预设快速排版条、Snap Assist 逐格选窗、原生 dialog 调度中心与防闪烁贴边 Dock。
    icon: 🪟
  - title: 类 Ant Design 的开发体验
    details: 提供 <LiquidGlassProvider> 全局主题与主色种子配置，双入口按需 tree-shaking，完整 TypeScript 严格类型推导。
    icon: 🧩
  - title: CSS @layer 零污染隔离
    details: 全部样式按 lg-tokens / lg-base / lg-components / lg-wm / lg-a11y 分层，可与 Tailwind、Ant Design 等体系和平共存。
    icon: 🎨
  - title: 无障碍与自动化样式门禁
    details: 全面覆盖 :focus-visible、焦点陷阱、prefers-reduced-transparency/motion 与 forced-colors，配套 style-guard 静态拦截回归。
    icon: ♿
  - title: 零业务、零路由强绑定
    details: 仅 peerDependencies 依赖 React 18/19，可无缝接入 Vite、Next.js、React Router、Electron 或任意前端工程。
    icon: ⚡
---
