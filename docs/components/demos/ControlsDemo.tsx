import { useState } from 'react';
import {
  Badge,
  Input,
  LiquidGlassProvider,
  SearchInput,
  Segmented,
  Switch,
  Tabs,
  Tag,
} from '@liquid-glass/ui';

export default function ControlsDemo() {
  const [checked, setChecked] = useState(true);
  const [seg, setSeg] = useState<'all' | 'running' | 'done'>('all');
  const [tab, setTab] = useState('t1');
  const [kw, setKw] = useState('');

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <Tag>默认标签</Tag>
          <Tag tone="accent">品牌色</Tag>
          <Tag tone="ok">正常</Tag>
          <Tag tone="warn">告警</Tag>
          <Tag tone="danger">异常</Tag>
          <Badge count={12} />
          <Badge count={128} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <Input placeholder="标准输入框..." />
          <SearchInput value={kw} onChange={(e) => setKw(e.target.value)} placeholder="带搜索图标的输入框..." />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Switch checked={checked} onChange={setChecked} aria-label="自动贴边开关" />
            <span>{checked ? '已开启' : '已关闭'}</span>
          </div>
          <Segmented
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'all', label: '全部' },
              { value: 'running', label: '进行中' },
              { value: 'done', label: '已完成' },
            ]}
          />
        </div>

        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            { key: 't1', label: '概览页签', content: '支持键盘 Tab 导航与焦点环高亮。' },
            { key: 't2', label: '配置页签', content: '所有控件均采用 --lg-* 令牌自动适配深浅主题。' },
          ]}
        />
      </div>
    </LiquidGlassProvider>
  );
}
