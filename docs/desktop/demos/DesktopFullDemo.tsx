import {
  Banner,
  Button,
  GlassCard,
  LiquidGlassProvider,
  Progress,
  SpotlightSearch,
  StatCard,
  Tag,
  toast,
  type SpotlightItem,
} from '@sdonian/liquid-glass-ui';
import { DesktopShell, type GlassAppItem } from '@sdonian/liquid-glass-ui/desktop';

const APPS: GlassAppItem[] = [
  { id: 'dashboard', label: '数据总览', icon: '◫', accent: '#0284c7', pinned: true },
  { id: 'tasks', label: '任务看板', icon: '✓', accent: '#2563eb', badge: 12, pinned: true },
  { id: 'notes', label: '便签灵感', icon: '✎', accent: '#d97706', pinned: true },
  { id: 'settings', label: '系统设置', icon: '⚙', accent: '#475569', pinned: true },
];

const SPOTLIGHT_ITEMS: SpotlightItem[] = APPS.map((a) => ({
  id: a.id,
  label: a.label,
  description: `打开或聚焦「${a.label}」窗口`,
  group: '桌面应用',
  icon: a.icon,
  accent: a.accent,
  badge: a.badge ?? undefined,
}));

export default function DesktopFullDemo() {
  return (
    <LiquidGlassProvider defaultTheme="light" accent="#0284c7" refract="auto">
      <DesktopShell
        apps={APPS}
        defaultAppId="dashboard"
        defaultMode="windowed"
        brand={<strong>Liquid Glass OS</strong>}
        topbarCenter={
          <SpotlightSearch
            items={SPOTLIGHT_ITEMS}
            shortcut="K"
            placeholder="搜索桌面应用（⌘K）..."
            onSelect={(item) => toast.info(`快速定位：${item.label}`)}
          />
        }
        renderApp={(id) => {
          if (id === 'dashboard') {
            return (
              <div style={{ display: 'grid', gap: 12 }}>
                <Banner tone="info">
                  试试拖拽标题栏到顶部呼出「快速排版条」，或点顶栏「一键排版」体验 Snap Assist 逐格选窗！
                </Banner>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                  <StatCard label="当前状态" value="多窗口" hint="支持八向缩放" />
                  <StatCard label="快捷分屏" value="Alt+方向键" hint="左/右/全屏/最小化" />
                </div>
                <GlassCard title="同步进度" extra={<Tag tone="ok">运行中</Tag>}>
                  <Progress percent={84} />
                </GlassCard>
              </div>
            );
          }
          return (
            <GlassCard title={`应用模块：${id}`} extra={<Tag tone="accent">独立窗口</Tag>}>
              <p style={{ margin: '0 0 12px', color: 'var(--lg-sub)' }}>
                窗口内容采用 100% 不透明实底，叠放时文字不串透；底部 Dock 支持点击右侧按钮贴边自动隐藏。
              </p>
              <Button variant="primary" onClick={() => toast.success(`已在 ${id} 执行操作`)}>
                测试交互
              </Button>
            </GlassCard>
          );
        }}
      />
    </LiquidGlassProvider>
  );
}
