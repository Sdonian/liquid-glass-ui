import { memo, useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export type LiveTickerTone = 'ok' | 'info' | 'warn' | 'err';

export interface LiveTickerItem {
  id: string;
  tag: string;
  text: string;
  tone: LiveTickerTone;
  durationMs?: number;
  /** 可选：将动态变化尾段（如秒级运行时间）拆出以配合 suffixRef 零重渲染更新 */
  textBase?: string;
  suffix?: string;
}

export interface LiveTickerProps {
  /** 常驻状态条 */
  resident: LiveTickerItem;
  /** 受控临时插播事件（若传此项则由外部控制队列；否则可通过 events 自动队列轮播） */
  activeEvent?: LiveTickerItem | null;
  /** 受控退场行与方向 */
  exiting?: { item: LiveTickerItem; dir: 'up' | 'down' } | null;
  /** 受控进场方向 */
  enterDir?: 'up' | 'down' | null;
  /** 非受控事件队列：数组变化时自动按顺序滚入播报，播完平滑切回 resident */
  events?: LiveTickerItem[];
  /** 单条插播默认停留时长（ms） */
  displayMs?: number;
  /** 指向常驻行 suffix span 的 ref（用于秒级计时直写 DOM） */
  suffixRef?: RefObject<HTMLSpanElement | null>;
  /** 鼠标悬停状态变化回调（受控模式用） */
  onHoverChange?: (hovered: boolean) => void;
  /** 点击当前播报条回调 */
  onClick?: (item: LiveTickerItem) => void;
  className?: string;
}

const ROLL_MS = 360;

export const LiveTicker = memo(function LiveTicker({
  resident,
  activeEvent: controlledEvent,
  exiting: controlledExiting,
  enterDir: controlledEnterDir,
  events,
  displayMs = 5000,
  suffixRef,
  onHoverChange,
  onClick,
  className,
}: LiveTickerProps) {
  const isControlled = controlledEvent !== undefined;
  const [innerEvent, setInnerEvent] = useState<LiveTickerItem | null>(null);
  const [innerExiting, setInnerExiting] = useState<{ item: LiveTickerItem; dir: 'up' | 'down' } | null>(null);
  const [innerEnterDir, setInnerEnterDir] = useState<'up' | 'down' | null>(null);

  const queueRef = useRef<LiveTickerItem[]>([]);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const hoveredRef = useRef(false);
  const holdTimerRef = useRef<number | null>(null);
  const rollTimerRef = useRef<number | null>(null);
  const currentRef = useRef<LiveTickerItem>(resident);

  const activeEvent = isControlled ? controlledEvent : innerEvent;
  const exiting = isControlled ? (controlledExiting ?? null) : innerExiting;
  const enterDir = isControlled ? (controlledEnterDir ?? null) : innerEnterDir;
  const current = activeEvent ?? resident;
  currentRef.current = current;

  const scheduleNext = useCallback(() => {
    if (isControlled) return;
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    const next = queueRef.current.shift() ?? null;
    const prev = currentRef.current;

    if (next) {
      setInnerExiting({ item: prev, dir: 'up' });
      setInnerEvent(next);
      setInnerEnterDir('up');
      if (rollTimerRef.current) window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = window.setTimeout(() => {
        setInnerExiting(null);
        setInnerEnterDir(null);
      }, ROLL_MS);

      const waitNext = () => {
        if (hoveredRef.current) {
          holdTimerRef.current = window.setTimeout(waitNext, 400);
          return;
        }
        scheduleNext();
      };
      holdTimerRef.current = window.setTimeout(waitNext, next.durationMs ?? displayMs);
    } else if (prev.id !== resident.id) {
      setInnerExiting({ item: prev, dir: 'down' });
      setInnerEvent(null);
      setInnerEnterDir('down');
      if (rollTimerRef.current) window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = window.setTimeout(() => {
        setInnerExiting(null);
        setInnerEnterDir(null);
      }, ROLL_MS);
    }
  }, [displayMs, isControlled, resident.id]);

  useEffect(() => {
    if (isControlled || !events?.length) return;
    let added = false;
    for (const ev of events) {
      if (!seenIdsRef.current.has(ev.id)) {
        seenIdsRef.current.add(ev.id);
        queueRef.current.push(ev);
        added = true;
      }
    }
    if (added && !innerEvent) {
      scheduleNext();
    }
  }, [events, innerEvent, isControlled, scheduleNext]);

  useEffect(
    () => () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      if (rollTimerRef.current) window.clearTimeout(rollTimerRef.current);
    },
    [],
  );

  const isTransient = activeEvent !== null;

  const renderRow = (item: LiveTickerItem, extraCls: string) => {
    const splitSuffix = item.suffix && item.textBase;
    return (
      <span className={`lg-ticker-row ${extraCls}`} key={`${item.id}-${extraCls}`}>
        <i className={`lg-ticker-dot tone-${item.tone}`} aria-hidden="true" />
        <span className={`lg-ticker-tag tone-${item.tone}`}>{item.tag}</span>
        <span className="lg-ticker-txt">
          {splitSuffix ? (
            <>
              {item.textBase} ·{' '}
              <span ref={extraCls === 'steady' ? suffixRef : undefined}>{item.suffix}</span>
            </>
          ) : (
            item.text
          )}
        </span>
      </span>
    );
  };

  return (
    <button
      type="button"
      className={`lg-ticker${isTransient ? ' is-event' : ''}${className ? ` ${className}` : ''}`}
      title={`${current.tag}：${current.text}`}
      aria-live="polite"
      onClick={() => onClick?.(current)}
      onMouseEnter={() => {
        hoveredRef.current = true;
        onHoverChange?.(true);
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        onHoverChange?.(false);
      }}
    >
      <span className="lg-ticker-stage">
        {exiting && renderRow(exiting.item, `out-${exiting.dir}`)}
        {renderRow(current, enterDir ? `in-${enterDir}` : 'steady')}
      </span>
    </button>
  );
});
