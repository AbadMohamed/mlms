import type { ReactNode } from 'react';

export function EmptyState({
  icon, title, message, action,
}: { icon: ReactNode; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mb-4">{icon}</div>
      <h3 className="font-semibold text-[var(--color-text)] dark:text-white">{title}</h3>
      <p className="text-sm text-[var(--color-text-secondary)] mt-1 max-w-sm">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
