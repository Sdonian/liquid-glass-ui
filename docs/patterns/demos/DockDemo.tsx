import { useState } from 'react';
import {
  Dock,
  Launchpad,
  LiquidGlassProvider,
  Switch,
  Tag,
  toast,
  type GlassAppItem,
} from '@sdonian/liquid-glass-ui';

const APPS: GlassAppItem[] = [
  { id: 'overview', label: '总览', icon: '◫', accent: 'linear-gradient(135deg, #38bdf8, #0284c7)', pinned: true },
  { id: 'daily', label: '日报', icon: '📅', accent: 'linear-gradient(135deg, #34d399, #059669)', badge: 120, pinned: true },
  { id: 'tasks', label: '任务看板', icon: '✓', accent: 'linear-gradient(135deg, #60a5fa, #2563eb)', badge: 18, pinned: true },
  { id: 'release', label: '发布计划', icon: '🚀', accent: 'linear-gradient(135deg, #f472b6, #db2777)', pinned: true },
  { id: 'notes', label: '便签', icon: '✎', accent: 'linear-gradient(135deg, #fbbf24, #d97706)', pinned: true },
  { id: 'settings', label: '设置', icon: '⚙', accent: 'linear-gradient(135deg, #64748b, #334155)', pinned: true },
];

export default function DockDemo() {
  const [activeId, setActiveId] = useState<string>('tasks');
  const [openIds, setOpenIds] = useState<string[]>(['overview', 'tasks', 'release']);
  const [minimizedIds, setMinimizedIds] = useState<string[]>(['release']);
  const [showLabels, setShowLabels] = useState(false);
  const [lpOpen, setLpOpen] = useState(false);

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, paddingTop: 28 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <Tag tone="accent">当前激活：{APPS.find((a) => a.id === activeId)?.label}</Tag>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <Switch checked={showLabels} onChange={setShowLabels} aria-label="显示文字标签" />
            <span>图标下方常显文字</span>
          </span>
        </div>

        <Dock
          apps={APPS}
          activeId={activeId}
          openIds={openIds}
          minimizedIds={minimizedIds}
          position="inline"
          showLabels={showLabels}
          onOpenLaunchpad={() => setLpOpen(true)}
          onSelect={(id) => {
            setActiveId(id);
            setOpenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
            setMinimizedIds((prev) => prev.filter((x) => x !== id));
            toast.info(`已切换到「${APPS.find((a) => a.id === id)?.label ?? id}」`);
          }}
        />

        <Launchpad
          open={lpOpen}
          apps={APPS}
          onSelect={(id) => {
            setActiveId(id);
            setOpenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
            toast.success(`从启动台打开「${APPS.find((a) => a.id === id)?.label ?? id}」`);
          }}
          onClose={() => setLpOpen(false)}
        />
      </div>
    </LiquidGlassProvider>
  );
}
