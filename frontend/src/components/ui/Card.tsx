import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white dark:bg-[var(--color-card-dark)] rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-5 ${className}`}>
      {children}
    </div>
  );
}

export function KpiCard({
  label, value, icon, trend,
}: { label: string; value: string | number; icon: ReactNode; trend?: { value: string; positive: boolean } }) {
  return (
    <Card className="flex items-start justify-between hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
      <div>
        <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
        <p className="text-2xl font-bold mt-1 text-[var(--color-text)] dark:text-white">{value}</p>
        {trend && (
          <p className={`text-xs mt-1 font-medium ${trend.positive ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
            {trend.positive ? '▲' : '▼'} {trend.value}
          </p>
        )}
      </div>
      <div className="p-2.5 rounded-[12px] bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
        {icon}
      </div>
    </Card>
  );
}
