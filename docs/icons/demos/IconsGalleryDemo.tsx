import { useMemo, useState } from 'react';
import {
  EmptyState,
  GlassSurface,
  LiquidGlassProvider,
  SearchInput,
  Segmented,
  Tag,
  toast,
} from '@sdonian/liquid-glass-ui';
import {
  ICON_CATALOG,
  ICON_CATEGORIES,
  IconCheck,
  type IconCategoryKey,
} from '@sdonian/liquid-glass-ui/icons';

type FilterCategory = 'all' | IconCategoryKey;
type IconSizeKey = '16' | '20' | '24';

const SIZE_OPTIONS: { value: IconSizeKey; label: string }[] = [
  { value: '16', label: '16px' },
  { value: '20', label: '20px' },
  { value: '24', label: '24px' },
];

export default function IconsGalleryDemo() {
  const [category, setCategory] = useState<FilterCategory>('all');
  const [keyword, setKeyword] = useState('');
  const [iconSize, setIconSize] = useState<IconSizeKey>('20');
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const categoryOptions = useMemo<{ value: FilterCategory; label: string }[]>(
    () => [
      { value: 'all', label: `全部 (${ICON_CATALOG.length})` },
      ...ICON_CATEGORIES.map((c) => ({
        value: c.key as FilterCategory,
        label: `${c.label} (${ICON_CATALOG.filter((item) => item.category === c.key).length})`,
      })),
    ],
    [],
  );

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return ICON_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [category, keyword]);

  const handleCopy = async (name: string) => {
    const snippet = `<${name} size={${iconSize}} />`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedName(name);
      toast.success(`已复制 ${snippet}`);
      window.setTimeout(() => {
        setCopiedName((prev) => (prev === name ? null : prev));
      }, 1400);
    } catch {
      toast.info(`组件名：${snippet}`);
    }
  };

  const numericSize = Number(iconSize);

  return (
    <LiquidGlassProvider defaultTheme="light">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* 顶部工具条：搜索 + 尺寸切换 */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            justifyContent: 'space-between',
          }}
        >
          <div style={{ flex: '1 1 260px', maxWidth: 420 }}>
            <SearchInput
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索图标名或中文关键词（如：监控、闪电、保存）..."
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Tag tone="accent">{filtered.length} 个图标</Tag>
            <Segmented
              aria-label="预览尺寸"
              value={iconSize}
              onChange={setIconSize}
              options={SIZE_OPTIONS}
            />
          </div>
        </div>

        {/* 分类切换 */}
        <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
          <Segmented
            aria-label="图标分类"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
          />
        </div>

        {/* 图标网格 */}
        {filtered.length === 0 ? (
          <EmptyState
            title="未找到匹配的图标"
            description="尝试更换英文组件名或中文关键词，或切回「全部」分类。"
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))',
              gap: 10,
            }}
          >
            {filtered.map((item) => {
              const Comp = item.component;
              const isCopied = copiedName === item.name;
              return (
                <GlassSurface
                  key={item.name}
                  level="surface"
                  onClick={() => handleCopy(item.name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCopy(item.name);
                    }
                  }}
                  title={`点击复制 <${item.name} size={${iconSize}} />`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '14px 8px',
                    borderRadius: 12,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: isCopied
                        ? 'var(--lg-accent-soft, rgba(10,132,255,0.14))'
                        : 'rgba(128, 128, 140, 0.08)',
                      color: isCopied ? 'var(--lg-accent)' : 'var(--lg-ink)',
                      transition: 'background 160ms ease, color 160ms ease',
                    }}
                  >
                    {isCopied ? <IconCheck size={numericSize} /> : <Comp size={numericSize} />}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      lineHeight: 1.3,
                      color: 'var(--lg-ink-secondary)',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      wordBreak: 'break-all',
                    }}
                  >
                    {item.name}
                  </span>
                </GlassSurface>
              );
            })}
          </div>
        )}
      </div>
    </LiquidGlassProvider>
  );
}
