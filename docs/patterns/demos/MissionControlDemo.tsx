import { useState } from 'react';
import {
  Button,
  LiquidGlassProvider,
  MissionControl,
  Tag,
  toast,
  type GlassAppItem,
  type WmState,
} from '@sdonian/liquid-glass-ui';

const APPS: GlassAppItem[] = [
  { id: 'overview', label: '数据总览', icon: '◫', accent: '#0284c7' },
  { id: 'tasks', label: '任务看板', icon: '✓', accent: '#2563eb' },
  { id: 'notes', label: '便签灵感', icon: '✎', accent: '#d97706' },
];

const INITIAL_WM: WmState = {
  mode: 'windowed',
  order: ['overview', 'tasks', 'notes'],
  activeId: 'tasks',
  windows: {
    overview: { id: 'overview', rect: { x: 40, y: 90, w: 680, h: 480 }, minimized: false, snap: 'left', z: 20 },
    tasks: { id: 'tasks', rect: { x: 740, y: 90, w: 660, h: 480 }, minimized: false, snap: 'right', z: 21 },
    notes: { id: 'notes', rect: { x: 260, y: 140, w: 560, h: 420 }, minimized: true, snap: 'none', z: 22 },
  },
};

export default function MissionControlDemo() {
  const [open, setOpen] = useState(false);
  const [wm, setWm] = useState<WmState>(INITIAL_WM);

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <Button variant="primary" onClick={() => setOpen(true)}>
          打开多任务调度中心 ({wm.order.length})
        </Button>
        <Tag tone="accent">前台窗口：{wm.activeId ?? '无'}</Tag>

        <MissionControl
          open={open}
          wm={wm}
          apps={APPS}
          onFocus={(id) => {
            setWm((prev) => ({ ...prev, activeId: id }));
            toast.info(`聚焦窗口：${APPS.find((a) => a.id === id)?.label ?? id}`);
          }}
          onCloseWin={(id) => {
            setWm((prev) => {
              const nextWins = { ...prev.windows };
              delete nextWins[id];
              const nextOrder = prev.order.filter((x) => x !== id);
              return { ...prev, windows: nextWins, order: nextOrder, activeId: nextOrder[0] ?? null };
            });
            toast.success(`已关闭窗口：${id}`);
          }}
          onCascade={() => toast.success('已触发层叠整理')}
          onClose={() => setOpen(false)}
        />
      </div>
    </LiquidGlassProvider>
  );
}
