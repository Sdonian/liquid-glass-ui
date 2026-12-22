import { Button, IconButton, LiquidGlassProvider, toast } from '@sdonian/liquid-glass-ui';

export default function ButtonDemo() {
  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Button variant="primary" onClick={() => toast.success('点击了主按钮')}>主按钮 Primary</Button>
          <Button onClick={() => toast.info('点击了默认按钮')}>默认 Default</Button>
          <Button variant="ghost">幽灵 Ghost</Button>
          <Button variant="danger">危险 Danger</Button>
          <Button disabled>禁用态（去色高可读）</Button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Button size="sm">小号 SM</Button>
          <Button size="md">中号 MD</Button>
          <Button size="lg">大号 LG</Button>
          <IconButton aria-label="刷新" onClick={() => toast.info('已刷新')}>↻</IconButton>
          <IconButton variant="primary" aria-label="新建">+</IconButton>
        </div>
      </div>
    </LiquidGlassProvider>
  );
}
