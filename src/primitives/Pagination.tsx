import { Button } from './Button';
import { Select } from './Select';

export interface PaginationProps {
  current: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[];
  showTotal?: boolean;
  onChange: (page: number, pageSize: number) => void;
  className?: string;
}

export function Pagination({
  current,
  pageSize,
  total,
  pageSizeOptions,
  showTotal = true,
  onChange,
  className,
}: PaginationProps) {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const clampedCurrent = Math.min(Math.max(1, current), totalPages);

  return (
    <nav className={['lg-table-pager', className ?? ''].filter(Boolean).join(' ')} aria-label="分页导航">
      {showTotal && <span className="lg-table-total">共 {total} 条</span>}
      {pageSizeOptions && pageSizeOptions.length > 0 && (
        <Select<number>
          size="sm"
          className="lg-table-pagesize"
          aria-label="每页条数"
          value={safeSize}
          options={pageSizeOptions.map((n) => ({
            value: n,
            label: `${n} 条/页`,
          }))}
          onChange={(nextSize) => onChange(1, nextSize)}
        />
      )}
      <div className="lg-table-pager-btns">
        <Button
          size="sm"
          variant="ghost"
          disabled={clampedCurrent <= 1}
          onClick={() => onChange(clampedCurrent - 1, safeSize)}
        >
          上一页
        </Button>
        <span className="lg-table-page-num">
          {clampedCurrent} / {totalPages}
        </span>
        <Button
          size="sm"
          variant="ghost"
          disabled={clampedCurrent >= totalPages}
          onClick={() => onChange(clampedCurrent + 1, safeSize)}
        >
          下一页
        </Button>
      </div>
    </nav>
  );
}
