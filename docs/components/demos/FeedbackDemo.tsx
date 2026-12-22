import { useState } from 'react';
import {
  Banner,
  Button,
  Drawer,
  Empty,
  LiquidGlassProvider,
  Modal,
  Progress,
  StatCard,
  toast,
} from '@sdonian/liquid-glass-ui';

export default function FeedbackDemo() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'grid', gap: 14 }}>
        <Banner tone="info">提示：Modal 基于原生 &lt;dialog&gt; Top Layer，Drawer 内置 useFocusTrap 焦点陷阱。</Banner>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Button variant="primary" onClick={() => setModalOpen(true)}>打开 Modal</Button>
          <Button onClick={() => setDrawerOpen(true)}>打开 Drawer</Button>
          <Button onClick={() => toast.success('保存成功')}>触发 Toast</Button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          <StatCard label="活跃窗口" value={4} hint="多窗口 60fps" />
          <StatCard label="对比度门禁" value="100%" hint="WCAG AA 4.5+" />
        </div>

        <Progress percent={72} />
        <Empty title="暂无任务记录" description="点击上方按钮体验弹窗、抽屉与全局提示。" />

        <Modal
          open={modalOpen}
          title="原生液态玻璃弹窗"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <Button onClick={() => setModalOpen(false)}>取消</Button>
              <Button variant="primary" onClick={() => { setModalOpen(false); toast.success('已确认'); }}>确认</Button>
            </>
          }
        >
          支持 Esc 键关闭、点击遮罩关闭以及自动焦点恢复。
        </Modal>

        <Drawer open={drawerOpen} title="右侧玻璃抽屉" onClose={() => setDrawerOpen(false)}>
          抽屉内部自动开启键盘焦点陷阱，防止焦点逃逸到背景页面。
        </Drawer>
      </div>
    </LiquidGlassProvider>
  );
}
