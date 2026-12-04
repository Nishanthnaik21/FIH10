import { cn } from '@/lib/utils';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const styles: Record<Variant, string> = {
  primary: 'bg-[var(--navy)] text-white hover:bg-[#16345a] border-transparent',
  secondary: 'bg-transparent text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-2)]',
  ghost: 'bg-transparent text-[var(--muted)] border-transparent hover:bg-[var(--surface-2)] hover:text-[var(--text)]',
  danger: 'bg-[#D7263D] text-white hover:bg-[#b81f33] border-transparent',
};

export function Button({ variant = 'secondary', size = 'md', className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'icon' }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg border font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap',
        size === 'sm' ? 'h-8 px-3 text-xs' : size === 'icon' ? 'h-9 w-9' : 'h-9 px-4 text-sm',
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn('h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--teal)] focus:ring-2 focus:ring-[color:color-mix(in_srgb,var(--teal)_15%,transparent)] placeholder:text-[var(--muted-2)]', props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn('h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--teal)]', props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--teal)] placeholder:text-[var(--muted-2)]', props.className)} />;
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'teal' | 'amber' | 'red' | 'green' }) {
  const map = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    teal: 'bg-teal-50 text-teal-700 border-teal-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border', map[tone])}>{children}</span>;
}

export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: string; count?: number }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1 border-b border-[var(--border)] mb-5">
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={cn('px-3 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors', value === t.id ? 'border-[var(--teal)] text-[var(--teal)]' : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]')}>
          {t.label}{typeof t.count === 'number' && <span className="ml-1.5 text-xs text-[var(--muted-2)]">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
