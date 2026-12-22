import { useState } from 'react';
import {
  Button,
  Launchpad,
  LiquidGlassProvider,
  Tag,
  toast,
  type GlassAppItem,
} from '@sdonian/liquid-glass-ui';

const APPS: GlassAppItem[] = [
  { id: 'overview', label: '总览', icon: '◫', accent: '#0284c7', group: '工作台' },
  { id: 'tasks', label: '任务看板', icon: '✓', accent: '#2563eb', group: '工作台' },
  { id: 'release', label: '发布计划', icon: '🚀', accent: '#db2777', group: '研发协同' },
  { id: 'sync', label: '项目同步', icon: '↻', accent: '#0d9488', group: '研发协同' },
  { id: 'docs', label: '知识库', icon: '📚', accent: '#6366f1', group: '资料工具' },
  { id: 'notes', label: '便签', icon: '✎', accent: '#d97706', group: '资料工具' },
  { id: 'clock', label: '考勤打卡', icon: '◷', accent: '#ea580c', group: '资料工具' },
  { id: 'settings', label: '配置中心', icon: '⚙', accent: '#475569', group: '系统' },
];

export default function LaunchpadDemo() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState('尚未打开');

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <Button variant="primary" onClick={() => setOpen(true)}>
          打开全部应用启动台
        </Button>
        <Tag tone="accent">最近启动：{picked}</Tag>

        <Launchpad
          open={open}
          apps={APPS}
          onSelect={(id) => {
            const label = APPS.find((a) => a.id === id)?.label ?? id;
            setPicked(label);
            toast.success(`已启动「${label}」`);
          }}
          onClose={() => setOpen(false)}
        />
      </div>
    </LiquidGlassProvider>
  );
}
