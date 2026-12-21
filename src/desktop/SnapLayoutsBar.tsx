import { memo, useEffect, useRef, useState } from 'react';
import { Segmented } from '../primitives/Controls';
import type { SnapLayoutId, SnapPreviewZone } from './types';
import { SNAP_LAYOUTS } from './windowManager';

export interface SnapLayoutsBarProps {
  open: boolean;
  dragMode?: boolean;
  activeId?: string | null;
  highlightSlot?: SnapPreviewZone;
  /** 定位方式：fixed（默认，悬浮顶部居中）/ inline（流式嵌入页面或文档预览） */
  position?: 'fixed' | 'inline';
  /** 点击外部自动关闭时忽略的选择器（如触发按钮） */
  ignoreOutsideSelector?: string;
  onSelectSlot: (layoutId: SnapLayoutId, slotIndex: number) => void;
  onApplyAll: (layoutId: SnapLayoutId) => void;
  onHoverPreview?: (zone: SnapPreviewZone) => void;
  onClose?: () => void;
}

export const SnapLayoutsBar = memo(function SnapLayoutsBar({
  open,
  dragMode = false,
  activeId = null,
  highlightSlot = null,
  position = 'fixed',
  ignoreOutsideSelector,
  onSelectSlot,
  onApplyAll,
  onHoverPreview,
  onClose,
}: SnapLayoutsBarProps) {
  const [mode, setMode] = useState<'snap-active' | 'arrange-all'>('snap-active');
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || dragMode || position === 'inline') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onHoverPreview?.(null);
        onClose?.();
      }
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (barRef.current?.contains(target)) return;
      if (ignoreOutsideSelector && target.closest(ignoreOutsideSelector)) return;
      onHoverPreview?.(null);
      onClose?.();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, dragMode, position, ignoreOutsideSelector, onHoverPreview, onClose]);

  if (!open) return null;

  const isSlotMode = dragMode || mode === 'snap-active';

  return (
    <div
      ref={barRef}
      className={[
        'lg-snap-bar',
        dragMode ? 'is-drag' : '',
        position === 'inline' ? 'is-inline' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role="region"
      aria-label="快速排版布局条"
      onMouseLeave={() => onHoverPreview?.(null)}
    >
      {!dragMode && (
        <div className="lg-snap-bar-head">
          <span className="lg-snap-bar-title">快速排版</span>
          <Segmented
            value={mode}
            onChange={setMode}
            aria-label="排版模式"
            options={[
              { value: 'snap-active', label: '逐格选窗', disabled: !activeId },
              { value: 'arrange-all', label: '一键排满' },
            ]}
          />
        </div>
      )}
      <div className="lg-snap-bar-strip">
        {SNAP_LAYOUTS.map((layout) => (
          <div key={layout.id} className={`lg-snap-card${!isSlotMode ? ' is-whole' : ''}`}>
            <div className="lg-snap-grid">
              {layout.slots.map((s, idx) => {
                const lit =
                  highlightSlot?.kind === 'slot' &&
                  highlightSlot.layoutId === layout.id &&
                  highlightSlot.slotIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    data-snap-layout={layout.id}
                    data-snap-slot={idx}
                    className={`lg-snap-cell${lit ? ' is-lit' : ''}`}
                    style={{
                      left: `calc(${s.x * 100}% + 2px)`,
                      top: `calc(${s.y * 100}% + 2px)`,
                      width: `calc(${s.w * 100}% - 4px)`,
                      height: `calc(${s.h * 100}% - 4px)`,
                    }}
                    aria-label={`${layout.label} 第 ${idx + 1} 格`}
                    onMouseEnter={() => {
                      if (isSlotMode) onHoverPreview?.({ kind: 'slot', layoutId: layout.id, slotIndex: idx });
                    }}
                    onClick={() => {
                      onHoverPreview?.(null);
                      if (!isSlotMode) onApplyAll(layout.id);
                      else onSelectSlot(layout.id, idx);
                    }}
                  />
                );
              })}
            </div>
            <span className="lg-snap-card-lbl">{layout.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
});
