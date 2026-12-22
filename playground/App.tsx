import { useState } from 'react';
import {
  Banner,
  Button,
  GlassCard,
  Input,
  LiquidGlassProvider,
  Modal,
  Progress,
  Segmented,
  StatCard,
  Switch,
  Tag,
  toast,
} from '../src';
import { DesktopShell, type GlassAppItem } from '../src/desktop';

const DEMO_APPS: GlassAppItem[] = [
  { id: 'overview', label: '仪表盘', icon: '◫', accent: '#0284c7', pinned: true },
  { id: 'components', label: '组件预览', icon: '❖', accent: '#7c3aed', pinned: true },
  { id: 'settings', label: '外观设置', icon: '⚙', accent: '#0f766e', pinned: true },
];

export default function PlaygroundApp() {
  const [modalOpen, setModalOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [tab, setTab] = useState<'all' | 'active'>('all');
  const [keyword, setKeyword] = useState('');

  return (
    <LiquidGlassProvider defaultTheme="light" accent="#0284c7" refract="auto">
      <DesktopShell
        apps={DEMO_APPS}
        defaultAppId="overview"
        defaultMode="windowed"
        brand={<strong>@sdonian/liquid-glass-ui Playground</strong>}
        renderApp={(id) => {
          if (id === 'overview') {
            return (
              <div style={{ display: 'grid', gap: 14 }}>
                <Banner tone="info">支持拖拽窗口、八向缩放、顶边快速排版、Snap Assist 逐格选窗与 Dock 贴边自动隐藏。</Banner>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                  <StatCard label="基础组件" value="18+" hint="对标 antd 常用集合" />
                  <StatCard label="布局模板" value="6" hint="含窄视口 25/50/25 自适应" />
                  <StatCard label="对比度门禁" value="AA 4.5+" hint="双主题无障碍回退" />
                </div>
                <GlassCard title="项目进度" subtitle="在窗口内自动触发 GlassDepthContext 去模糊">
                  <Progress percent={78} />
                </GlassCard>
              </div>
            );
          }

          if (id === 'components') {
            return (
              <GlassCard
                title="基础控件示例"
                extra={<Tag tone="accent">v0.1.0</Tag>}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button variant="primary" onClick={() => toast.success('操作已保存')}>主按钮</Button>
                    <Button onClick={() => setModalOpen(true)}>打开原生弹窗</Button>
                    <Button variant="danger">危险操作</Button>
                    <Button disabled>禁用态（去色高可读）</Button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <Switch checked={enabled} onChange={setEnabled} aria-label="开关示例" />
                    <Segmented
                      value={tab}
                      onChange={setTab}
                      options={[
                        { value: 'all', label: '全部' },
                        { value: 'active', label: '进行中' },
                      ]}
                    />
                  </div>
                  <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="输入关键词过滤..." />
                </div>
              </GlassCard>
            );
          }

          return (
            <GlassCard title="关于 @sdonian/liquid-glass-ui">
              <p style={{ margin: 0, color: 'var(--lg-sub)' }}>
                零路由绑定、零业务耦合、CSS @layer 完全隔离，可直接发布至 npm 或通过 pnpm workspace 被任意 React 18/19 项目消费。
              </p>
            </GlassCard>
          );
        }}
      />

      <Modal
        open={modalOpen}
        title="液态玻璃原生弹窗"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button onClick={() => setModalOpen(false)}>取消</Button>
            <Button variant="primary" onClick={() => { setModalOpen(false); toast.success('已确认'); }}>确认</Button>
          </>
        }
      >
        基于原生 <code>&lt;dialog&gt;</code> Top Layer 实现，自带 Esc 关闭、背景点击关闭与毛玻璃遮罩。
      </Modal>
    </LiquidGlassProvider>
  );
}
