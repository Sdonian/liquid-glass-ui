import { useState } from 'react';
import {
  LiquidGlassProvider,
  SnapLayoutsBar,
  Tag,
  toast,
  type SnapPreviewZone,
} from '@sdonian/liquid-glass-ui';

export default function SnapLayoutsDemo() {
  const [hoverZone, setHoverZone] = useState<SnapPreviewZone>(null);
  const [lastAction, setLastAction] = useState('点击任意布局格子测试');

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
        <SnapLayoutsBar
          open
          position="inline"
          activeId="demo-win"
          highlightSlot={hoverZone}
          onHoverPreview={setHoverZone}
          onSelectSlot={(layoutId, slotIndex) => {
            const msg = `逐格选窗：${layoutId} 第 ${slotIndex + 1} 格`;
            setLastAction(msg);
            toast.success(msg);
          }}
          onApplyAll={(layoutId) => {
            const msg = `一键排满：${layoutId}`;
            setLastAction(msg);
            toast.success(msg);
          }}
        />
        <Tag tone="accent">{lastAction}</Tag>
      </div>
    </LiquidGlassProvider>
  );
}
