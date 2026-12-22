import { GlassCard, GlassSurface, LiquidGlassProvider, Tag } from '@sdonian/liquid-glass-ui';

export default function GlassSurfaceDemo() {
  return (
    <LiquidGlassProvider defaultTheme="light" refract="auto">
      <div
        style={{
          padding: 20,
          borderRadius: 20,
          background:
            'radial-gradient(circle at 20% 20%, rgba(56,189,248,0.34), transparent 55%), radial-gradient(circle at 80% 80%, rgba(167,139,250,0.28), transparent 55%), #e8f3ff',
          display: 'grid',
          gap: 14,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <GlassSurface level="chrome" style={{ padding: 14 }}>
            <strong>chrome</strong>
            <div style={{ fontSize: 12, color: 'var(--lg-dim)' }}>顶栏 / Dock 壳层高透玻璃</div>
          </GlassSurface>
          <GlassSurface level="surface" style={{ padding: 14 }}>
            <strong>surface</strong>
            <div style={{ fontSize: 12, color: 'var(--lg-dim)' }}>常规内容卡片玻璃</div>
          </GlassSurface>
          <GlassSurface level="popover" style={{ padding: 14 }}>
            <strong>popover</strong>
            <div style={{ fontSize: 12, color: 'var(--lg-dim)' }}>高实度浮层防串字</div>
          </GlassSurface>
          <GlassSurface level="solid" style={{ padding: 14 }}>
            <strong>solid</strong>
            <div style={{ fontSize: 12, color: 'var(--lg-dim)' }}>100% 实底高可读</div>
          </GlassSurface>
        </div>

        <GlassCard
          title="自动嵌套去模糊演示"
          subtitle="外层卡片保留毛玻璃，内层 GlassSurface 自动检测 GlassDepthContext > 0 并关闭冗余模糊"
          extra={<Tag tone="ok">60fps 优化</Tag>}
        >
          <GlassSurface level="surface" style={{ padding: 12 }}>
            我处于嵌套深度 1，自动切换为 <code>.is-nested</code> 轻实底，不再触发二层 GPU 模糊 Pass。
          </GlassSurface>
        </GlassCard>
      </div>
    </LiquidGlassProvider>
  );
}
