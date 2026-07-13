import type { ReactNode } from 'react';

const colorMap: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  orange: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
  gray: 'bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400',
  purple: 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
};

const statusColor: Record<string, string> = {
  COLLECTED: 'blue', IN_TRANSIT: 'yellow', RECEIVED: 'blue', IN_PREPARATION: 'purple',
  IN_ANALYSIS: 'purple', QUALITY_CHECK: 'yellow', VALIDATED: 'green', APPROVED: 'green',
  REPORTED: 'green', ARCHIVED: 'gray', DISPOSED: 'gray', REJECTED: 'red',
  PASS: 'green', FAIL: 'red', UNDER_REVIEW: 'yellow',
  DRAFT: 'gray', PENDING_APPROVAL: 'yellow', SENT: 'green',
  ACTIVE: 'green', PLANNING: 'blue', ON_HOLD: 'orange', CLOSED: 'gray',
  HIGH: 'orange', URGENT: 'red', NORMAL: 'blue', LOW: 'gray',
};

export function StatusBadge({ status }: { status: string }) {
  const color = statusColor[status] ?? 'gray';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${colorMap[color]}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function Badge({ children, color = 'gray' }: { children: ReactNode; color?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${colorMap[color]}`}>
      {children}
    </span>
  );
}
