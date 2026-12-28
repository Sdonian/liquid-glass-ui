import path from 'node:path';
import { defineConfig } from '@rspress/core';
import { pluginPreview } from '@rspress/plugin-preview';
import { pluginPlayground } from '@rspress/plugin-playground';

const lgAlias = {
  '@sdonian/liquid-glass-ui/desktop': path.resolve(__dirname, 'src/desktop.ts'),
  '@sdonian/liquid-glass-ui/icons': path.resolve(__dirname, 'src/icons.ts'),
  '@sdonian/liquid-glass-ui/styles.css': path.resolve(__dirname, 'src/styles/index.css'),
  '@sdonian/liquid-glass-ui/tokens.css': path.resolve(__dirname, 'src/styles/tokens.css'),
  '@sdonian/liquid-glass-ui': path.resolve(__dirname, 'src/index.ts'),
};

export default defineConfig({
  root: path.resolve(__dirname, 'docs'),
  base: process.env.DOCS_BASE ?? '/',
  title: 'Liquid Glass UI',
  description: 'macOS Tahoe + Windows 11 Snap 风格 React 液态玻璃组件库与多窗口桌面套件',
  lang: 'zh',
  llms: true,
  globalStyles: path.resolve(__dirname, 'docs/styles/docs.css'),
  builderConfig: {
    resolve: {
      alias: lgAlias,
    },
  },
  plugins: [
    pluginPreview({
      iframeOptions: {
        builderConfig: {
          source: {
            preEntry: [path.resolve(__dirname, 'docs/styles/iframe-entry.css')],
          },
          resolve: {
            alias: lgAlias,
          },
        },
      },
    }),
    pluginPlayground({
      include: [
        ['@sdonian/liquid-glass-ui', path.resolve(__dirname, 'src/index.ts')],
        ['@sdonian/liquid-glass-ui/icons', path.resolve(__dirname, 'src/icons.ts')],
      ],
    }),
  ],
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: '基础组件', link: '/components/glass-surface', activeMatch: '/components/' },
      { text: '图标库', link: '/icons/', activeMatch: '/icons/' },
      { text: '功能组件', link: '/patterns/topbar', activeMatch: '/patterns/' },
      { text: '多窗口桌面', link: '/desktop/desktop-shell', activeMatch: '/desktop/' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '开始使用',
          items: [
            { text: '快速上手', link: '/guide/getting-started' },
            { text: '主题、材质与无障碍', link: '/guide/theming' },
          ],
        },
      ],
      '/components/': [
        {
          text: '通用与材质',
          items: [
            { text: 'GlassSurface / GlassCard', link: '/components/glass-surface' },
            { text: 'Button 按钮', link: '/components/button' },
          ],
        },
        {
          text: '表单与数据展示',
          items: [
            { text: 'Controls 表单与标签', link: '/components/controls' },
          ],
        },
        {
          text: '反馈与浮层',
          items: [
            { text: 'Modal / Drawer / Toast', link: '/components/feedback' },
            { text: 'Copy / Scroller / Confirm', link: '/components/utilities' },
          ],
        },
      ],
      '/icons/': [
        {
          text: '图标库',
          items: [
            { text: '全部图标与分类', link: '/icons/' },
          ],
        },
      ],
      '/patterns/': [
        {
          text: '导航与状态功能组件',
          items: [
            { text: 'GlassTopBar 悬浮顶栏', link: '/patterns/topbar' },
            { text: 'SpotlightSearch 聚焦搜索栏', link: '/patterns/spotlight' },
            { text: 'LiveTicker 实时播报条', link: '/patterns/live-ticker' },
            { text: 'SelectionBanner / ChipFilterBar', link: '/patterns/selection-and-filter' },
            { text: 'Dock 程序坞', link: '/patterns/dock' },
            { text: 'Launchpad 应用启动台', link: '/patterns/launchpad' },
          ],
        },
        {
          text: '窗口排版与调度功能组件',
          items: [
            { text: 'SnapLayoutsBar 分屏排版条', link: '/patterns/snap-layouts' },
            { text: 'MissionControl 调度中心', link: '/patterns/mission-control' },
          ],
        },
      ],
      '/desktop/': [
        {
          text: '多窗口桌面 OS 套件',
          items: [
            { text: 'DesktopShell 交互演示', link: '/desktop/desktop-shell' },
            { text: 'WindowManager 状态机与排版', link: '/desktop/window-manager' },
          ],
        },
      ],
    },
    outlineTitle: '本页目录',
    prevPageText: '上一篇',
    nextPageText: '下一篇',
    searchPlaceholderText: '搜索组件、令牌或桌面能力...',
    footer: {
      message: 'MIT Licensed · @sdonian/liquid-glass-ui',
    },
  },
});
