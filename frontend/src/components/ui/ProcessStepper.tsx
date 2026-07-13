import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

export interface StepDef {
  key: string;
  label: string;
  icon?: ReactNode;
}

interface ProcessStepperProps {
  steps: StepDef[];
  currentKey: string;
  rejectedKey?: string; // if current status equals this, show as a red terminal state
}

export function ProcessStepper({ steps, currentKey, rejectedKey }: ProcessStepperProps) {
  const isRejected = rejectedKey && currentKey === rejectedKey;
  const currentIndex = steps.findIndex((s) => s.key === currentKey);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex items-start min-w-max">
        {steps.map((step, i) => {
          const done = !isRejected && i < currentIndex;
          const active = !isRejected && i === currentIndex;
          const upcoming = !isRejected && i > currentIndex;

          return (
            <div key={step.key} className="flex items-start">
              <div className="flex flex-col items-center w-24">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors
                    ${done ? 'bg-[var(--color-success)] text-white' : ''}
                    ${active ? 'bg-[var(--color-primary)] text-white ring-4 ring-[var(--color-primary)]/20' : ''}
                    ${upcoming ? 'bg-slate-100 dark:bg-slate-700 text-slate-400' : ''}
                  `}
                >
                  {done ? <Check size={15} /> : i + 1}
                </div>
                <p className={`mt-2 text-[11px] text-center leading-tight ${active ? 'font-semibold text-[var(--color-text)] dark:text-white' : 'text-[var(--color-text-secondary)]'}`}>
                  {step.label}
                </p>
              </div>
              {i < steps.length - 1 && (
                <div className={`h-[2px] w-8 mt-4 shrink-0 ${done ? 'bg-[var(--color-success)]' : 'bg-slate-200 dark:bg-slate-700'}`} />
              )}
            </div>
          );
        })}
      </div>
      {isRejected && (
        <p className="text-xs font-medium text-[var(--color-danger)] mt-2">
          ⚠ Sample was rejected during this workflow — see chain of custody notes below.
        </p>
      )}
    </div>
  );
}
