import { useState } from 'react';
import {
  Button,
  LiquidGlassProvider,
  LiveTicker,
  toast,
  type LiveTickerItem,
} from '@sdonian/liquid-glass-ui';

const RESIDENT: LiveTickerItem = {
  id: 'sys-resident',
  tag: '系统监控',
  text: 'CPU 14.2% · 内存 48% · 请求 32次/分 · 已运行 3天 08:21:10',
  tone: 'ok',
};

const SAMPLES: Array<Omit<LiveTickerItem, 'id'>> = [
  { tag: '编译', text: 'packages/liquid-glass-ui 编译通过（1.2s）', tone: 'ok' },
  { tag: '同步', text: '项目同步完成 · 3 个仓库已更新', tone: 'info' },
  { tag: '告警', text: '测试环境磁盘占用达到 86%，请及时清理', tone: 'warn' },
  { tag: '构建', text: '夜间流水线执行失败：单测超时', tone: 'err' },
];

export default function LiveTickerDemo() {
  const [events, setEvents] = useState<LiveTickerItem[]>([]);
  const [seq, setSeq] = useState(0);

  const pushSample = (idx: number) => {
    const sample = SAMPLES[idx];
    const nextId = `ev-${seq + 1}`;
    setSeq((n) => n + 1);
    setEvents((prev) => [...prev, { id: nextId, ...sample, durationMs: 3600 }]);
  };

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
        <LiveTicker
          resident={RESIDENT}
          events={events}
          onClick={(item) => toast.info(`点击了播报：${item.tag} - ${item.text}`)}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button size="sm" variant="primary" onClick={() => pushSample(0)}>插播成功事件</Button>
          <Button size="sm" onClick={() => pushSample(1)}>插播信息事件</Button>
          <Button size="sm" onClick={() => pushSample(2)}>插播告警事件</Button>
          <Button size="sm" variant="danger" onClick={() => pushSample(3)}>插播异常事件</Button>
        </div>
      </div>
    </LiquidGlassProvider>
  );
}
