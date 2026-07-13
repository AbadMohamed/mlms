import type { InputHTMLAttributes, SelectHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

export function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium text-[var(--color-text)] dark:text-slate-200 mb-1.5">
        {label} {required && <span className="text-[var(--color-danger)]">*</span>}
      </span>
      {children}
    </label>
  );
}

const baseClass =
  'w-full rounded-[8px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-[var(--color-text)] dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={baseClass} {...props} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={baseClass} {...props} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={baseClass} rows={3} {...props} />;
}
