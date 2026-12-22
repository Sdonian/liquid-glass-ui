import { useState } from 'react';
import {
  LiquidGlassProvider,
  SpotlightSearch,
  Tag,
  toast,
  type SpotlightItem,
} from '@sdonian/liquid-glass-ui';

const ITEMS: SpotlightItem[] = [
  { id: 'dashboard', label: '数据总览', description: '实时监控与核心指标', group: '应用导航', icon: '◫', accent: '#0284c7', keywords: ['home', 'overview'] },
  { id: 'tasks', label: '任务看板', description: '56 项待处理任务', group: '应用导航', icon: '✓', accent: '#2563eb', badge: 56, keywords: ['kanban', 'todo'] },
  { id: 'sync', label: '项目同步', description: '跨仓代码与状态自动同步', group: '应用导航', icon: '↻', accent: '#0d9488', keywords: ['git', 'sync'] },
  { id: 'theme', label: '切换深浅主题', description: '在浅色极光与深色磨砂间切换', group: '系统命令', icon: '◐', accent: '#6366f1', shortcut: '⌘⇧D' },
  { id: 'layout', label: '一键四宫格排版', description: '自动排列当前所有窗口', group: '系统命令', icon: '⊞', accent: '#d97706', shortcut: 'Alt+4' },
];

export default function SpotlightDemo() {
  const [lastPicked, setLastPicked] = useState<string>('尚未选择');

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ minHeight: 280, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <SpotlightSearch
          items={ITEMS}
          shortcut="K"
          placeholder="点击此处或按 Ctrl/⌘ + K，支持 ↑↓ 选择、Enter 确认..."
          onSelect={(item) => {
            setLastPicked(`${item.group} / ${item.label}`);
            toast.success(`已执行：${item.label}`);
          }}
        />
        <div style={{ fontSize: 13, color: 'var(--lg-sub)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>最近触发：</span>
          <Tag tone="accent">{lastPicked}</Tag>
        </div>
      </div>
    </LiquidGlassProvider>
  );
}
