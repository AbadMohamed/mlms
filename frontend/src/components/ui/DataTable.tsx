import { useMemo, useState, type ReactNode } from 'react';
import { ChevronUp, ChevronDown, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { TableSkeleton } from './Skeleton';
import { EmptyState } from './EmptyState';
import { Inbox } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  accessor?: (row: T) => string | number;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  searchable?: boolean;
  pageSize?: number;
  emptyTitle?: string;
  emptyMessage?: string;
  rowKey: (row: T) => string;
}

export function DataTable<T>({
  columns, data, loading, searchable = true, pageSize = 10, emptyTitle = 'No records found',
  emptyMessage = 'No data is available yet.', rowKey,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(pageSize);

  const filtered = useMemo(() => {
    if (!search) return data;
    const s = search.toLowerCase();
    return data.filter((row) => JSON.stringify(row).toLowerCase().includes(s));
  }, [data, search]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    const acc = col?.accessor;
    if (!acc) return filtered;
    return [...filtered].sort((a, b) => {
      const av = acc(a); const bv = acc(b);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const paged = sorted.slice((page - 1) * perPage, page * perPage);

  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  }

  return (
    <div>
      {searchable && (
        <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search records..."
              className="w-full pl-9 pr-3 py-2 rounded-[8px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40"
            />
          </div>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Showing {sorted.length === 0 ? 0 : (page - 1) * perPage + 1}-{Math.min(page * perPage, sorted.length)} of {sorted.length} records
          </p>
        </div>
      )}

      <div className="overflow-x-auto rounded-[12px] border border-slate-100 dark:border-slate-700">
        <table className="min-w-full text-sm">
          <thead className="bg-[#F1F5F9] dark:bg-slate-800 sticky top-0">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  className={`text-left px-4 py-3 font-semibold text-[var(--color-text)] dark:text-slate-200 whitespace-nowrap ${col.sortable ? 'cursor-pointer select-none' : ''}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && sortKey === col.key && (sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} className="p-4"><TableSkeleton cols={columns.length} /></td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={columns.length}><EmptyState icon={<Inbox size={28} />} title={emptyTitle} message={emptyMessage} /></td></tr>
            ) : (
              paged.map((row, i) => (
                <tr key={rowKey(row)} className={`${i % 2 === 0 ? 'bg-white dark:bg-transparent' : 'bg-slate-50/60 dark:bg-slate-800/40'} hover:bg-blue-50/50 dark:hover:bg-slate-800 transition-colors`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 whitespace-nowrap text-[var(--color-text)] dark:text-slate-200">
                      {col.render ? col.render(row) : (row as any)[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-md px-2 py-1"
          >
            {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n} / page</option>)}
          </select>
          <div className="flex items-center gap-2">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 disabled:opacity-40">
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs text-[var(--color-text-secondary)]">Page {page} of {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 disabled:opacity-40">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
