import { useMemo, useState, type Key, type ReactNode } from 'react';
import { Button } from './Button';
import { Empty } from './Overlay';
import { Select } from './Select';
import { IconChevronDown, IconChevronUp, IconSort } from './icons';

export type DataTableAlign = 'left' | 'center' | 'right';
export type SortOrder = 'asc' | 'desc' | null;

export interface DataTableColumn<T> {
  key: string;
  title: ReactNode;
  dataIndex?: keyof T;
  render?: (value: unknown, record: T, index: number) => ReactNode;
  width?: number | string;
  align?: DataTableAlign;
  sorter?: boolean | ((a: T, b: T) => number);
  className?: string;
}

export interface DataTablePagination {
  current: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[];
  onChange: (page: number, pageSize: number) => void;
}

export interface DataTableRowSelection<T> {
  selectedRowKeys: Key[];
  onChange: (keys: Key[], selectedRows: T[]) => void;
  getCheckboxDisabled?: (record: T) => boolean;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  dataSource: T[];
  rowKey: keyof T | ((record: T, index: number) => Key);
  loading?: boolean;
  empty?: ReactNode;
  pagination?: DataTablePagination | false;
  rowSelection?: DataTableRowSelection<T>;
  stickyHeader?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

function getRowKey<T>(record: T, rowKey: DataTableProps<T>['rowKey'], index: number): Key {
  if (typeof rowKey === 'function') return rowKey(record, index);
  const val = record[rowKey];
  return typeof val === 'string' || typeof val === 'number' ? val : index;
}

export function DataTable<T extends object>({
  columns,
  dataSource,
  rowKey,
  loading = false,
  empty,
  pagination = false,
  rowSelection,
  stickyHeader = false,
  size = 'md',
  className,
  ariaLabel = '数据表格',
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortOrder) return dataSource;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sorter) return dataSource;
    const copy = [...dataSource];
    copy.sort((a, b) => {
      let cmp = 0;
      if (typeof col.sorter === 'function') {
        cmp = col.sorter(a, b);
      } else if (col.dataIndex) {
        const av = a[col.dataIndex];
        const bv = b[col.dataIndex];
        if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv;
        else cmp = String(av ?? '').localeCompare(String(bv ?? ''), 'zh-CN');
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [columns, dataSource, sortKey, sortOrder]);

  const toggleSort = (key: string) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortOrder('asc');
    } else if (sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortKey(null);
      setSortOrder(null);
    }
  };

  const selectedSet = useMemo(() => new Set(rowSelection?.selectedRowKeys ?? []), [rowSelection]);
  const selectableRows = useMemo(
    () =>
      rowSelection
        ? sortedData
            .map((record, index) => ({ record, key: getRowKey(record, rowKey, index) }))
            .filter(({ record }) => !rowSelection.getCheckboxDisabled?.(record))
        : [],
    [rowSelection, rowKey, sortedData],
  );
  const allChecked =
    selectableRows.length > 0 && selectableRows.every(({ key }) => selectedSet.has(key));
  const someChecked =
    !allChecked && selectableRows.some(({ key }) => selectedSet.has(key));

  const toggleAll = () => {
    if (!rowSelection) return;
    if (allChecked) {
      const drop = new Set(selectableRows.map((x) => x.key));
      const nextKeys = rowSelection.selectedRowKeys.filter((k) => !drop.has(k));
      const nextRows = sortedData.filter((r, i) => nextKeys.includes(getRowKey(r, rowKey, i)));
      rowSelection.onChange(nextKeys, nextRows);
    } else {
      const merged = new Set(rowSelection.selectedRowKeys);
      selectableRows.forEach(({ key }) => merged.add(key));
      const nextKeys = Array.from(merged);
      const nextRows = sortedData.filter((r, i) => nextKeys.includes(getRowKey(r, rowKey, i)));
      rowSelection.onChange(nextKeys, nextRows);
    }
  };

  const toggleOne = (key: Key) => {
    if (!rowSelection) return;
    const merged = new Set(rowSelection.selectedRowKeys);
    if (merged.has(key)) merged.delete(key);
    else merged.add(key);
    const nextKeys = Array.from(merged);
    const nextRows = sortedData.filter((r, i) => nextKeys.includes(getRowKey(r, rowKey, i)));
    rowSelection.onChange(nextKeys, nextRows);
  };

  const totalPages = pagination ? Math.max(1, Math.ceil(pagination.total / Math.max(1, pagination.pageSize))) : 1;

  return (
    <div className={['lg-table-wrap', `is-${size}`, stickyHeader ? 'is-sticky' : '', className ?? ''].filter(Boolean).join(' ')}>
      <div className="lg-table-scroll lg-scroll" role="region" aria-label={ariaLabel}>
        <table className="lg-table">
          <thead>
            <tr>
              {rowSelection && (
                <th className="lg-table-check">
                  <input
                    type="checkbox"
                    aria-label="全选本页"
                    checked={allChecked}
                    ref={(el) => {
                      if (el) el.indeterminate = someChecked;
                    }}
                    onChange={toggleAll}
                  />
                </th>
              )}
              {columns.map((col) => {
                const isActive = sortKey === col.key && sortOrder !== null;
                return (
                  <th
                    key={col.key}
                    style={{ width: col.width, textAlign: col.align ?? 'left' }}
                    className={col.className}
                    aria-sort={
                      !col.sorter ? undefined : isActive ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'
                    }
                  >
                    {col.sorter ? (
                      <button
                        type="button"
                        className="lg-table-sort"
                        onClick={() => toggleSort(col.key)}
                      >
                        <span>{col.title}</span>
                        <span className="lg-table-sort-ico" aria-hidden="true">
                          {isActive ? (sortOrder === 'asc' ? <IconChevronUp size={12} /> : <IconChevronDown size={12} />) : <IconSort size={12} />}
                        </span>
                      </button>
                    ) : (
                      col.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedData.length === 0 && !loading ? (
              <tr>
                <td colSpan={columns.length + (rowSelection ? 1 : 0)} className="lg-table-empty-cell">
                  {empty ?? <Empty title="暂无数据" />}
                </td>
              </tr>
            ) : (
              sortedData.map((record, index) => {
                const key = getRowKey(record, rowKey, index);
                const disabled = rowSelection?.getCheckboxDisabled?.(record) ?? false;
                const checked = selectedSet.has(key);
                return (
                  <tr key={key} className={checked ? 'is-selected' : undefined}>
                    {rowSelection && (
                      <td className="lg-table-check">
                        <input
                          type="checkbox"
                          aria-label={`选择第 ${index + 1} 行`}
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleOne(key)}
                        />
                      </td>
                    )}
                    {columns.map((col) => {
                      const raw = col.dataIndex ? record[col.dataIndex] : undefined;
                      const content = col.render ? col.render(raw, record, index) : (raw as ReactNode);
                      return (
                        <td
                          key={col.key}
                          style={{ textAlign: col.align ?? 'left' }}
                          className={col.className}
                        >
                          {content}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {loading && (
        <div className="lg-table-loading" role="status" aria-live="polite">
          <span className="lg-spinner-ring is-md" aria-hidden="true" />
        </div>
      )}

      {pagination && (
        <div className="lg-table-pager">
          <span className="lg-table-total">共 {pagination.total} 条</span>
          {pagination.pageSizeOptions && pagination.pageSizeOptions.length > 0 && (
            <Select<number>
              size="sm"
              className="lg-table-pagesize"
              aria-label="每页条数"
              value={pagination.pageSize}
              options={pagination.pageSizeOptions.map((n) => ({
                value: n,
                label: `${n} 条/页`,
              }))}
              onChange={(nextSize) => pagination.onChange(1, nextSize)}
            />
          )}
          <div className="lg-table-pager-btns">
            <Button
              size="sm"
              variant="ghost"
              disabled={pagination.current <= 1}
              onClick={() => pagination.onChange(pagination.current - 1, pagination.pageSize)}
            >
              上一页
            </Button>
            <span className="lg-table-page-num">
              {pagination.current} / {totalPages}
            </span>
            <Button
              size="sm"
              variant="ghost"
              disabled={pagination.current >= totalPages}
              onClick={() => pagination.onChange(pagination.current + 1, pagination.pageSize)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
