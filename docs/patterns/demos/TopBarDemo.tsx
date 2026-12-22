import { useState } from 'react';
import {
  Button,
  GlassTopBar,
  LiquidGlassProvider,
  SpotlightSearch,
  Tag,
  toast,
  type SpotlightItem,
} from '@sdonian/liquid-glass-ui';

const SEARCH_ITEMS: SpotlightItem[] = [
  { id: 'overview', label: '工作台总览', description: '今日关键指标与待办', group: '页面', icon: '◫', accent: '#0284c7' },
  { id: 'release', label: '发布计划', description: 'v2.4.0 灰度窗口', group: '页面', icon: '🚀', accent: '#db2777', badge: '进行中' },
  { id: 'new-task', label: '新建任务', description: '快速创建看板卡片', group: '快捷命令', icon: '+', accent: '#2563eb', shortcut: 'N' },
];

export default function TopBarDemo() {
  const [dark, setDark] = useState(false);

  return (
    <LiquidGlassProvider theme={dark ? 'dark' : 'light'}>
      <div
        style={{
          padding: 18,
          borderRadius: 20,
          minHeight: 220,
          background: dark
            ? 'radial-gradient(circle at 20% 25%, rgba(14,165,233,0.28), transparent 50%), radial-gradient(circle at 80% 75%, rgba(139,92,246,0.25), transparent 50%), #080d1a'
            : 'radial-gradient(circle at 20% 25%, rgba(56,189,248,0.32), transparent 50%), radial-gradient(circle at 80% 75%, rgba(167,139,250,0.26), transparent 50%), #e8f3ff',
        }}
      >
        <GlassTopBar
          position="inline"
          left={
            <>
              <strong style={{ fontSize: 14 }}>Liquid Glass</strong>
              <Tag tone="accent">Workspace</Tag>
            </>
          }
          center={
            <SpotlightSearch
              items={SEARCH_ITEMS}
              shortcut={false}
              placeholder="搜索页面或快捷命令..."
              onSelect={(item) => toast.success(`已跳转到「${item.label}」`)}
            />
          }
          right={
            <>
              <Button size="sm" onClick={() => setDark((v) => !v)}>
                {dark ? '浅色' : '深色'}
              </Button>
              <Button size="sm" variant="primary" onClick={() => toast.info('打开新建菜单')}>
                新建
              </Button>
            </>
          }
        />
      </div>
    </LiquidGlassProvider>
  );
}
