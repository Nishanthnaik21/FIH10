import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <div className={cn('bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius)] shadow-[var(--shadow)]', pad && 'p-5', className)}>{children}</div>;
}

export function CardHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h3 className="text-[15px] font-semibold text-[var(--text)]">{title}</h3>
        {subtitle && <p className="text-xs text-[var(--muted)] mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function StatCard({ label, value, sub, icon, tone }: { label: string; value: string | number; sub?: string; icon: ReactNode; tone?: string }) {
  return (
    <Card className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `color-mix(in srgb, ${tone || 'var(--teal)'} 12%, transparent)`, color: tone || 'var(--teal)' }}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-semibold mt-1 tracking-tight tabular-nums" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>{value}</p>
        {sub && <p className="text-xs text-[var(--muted)] mt-1">{sub}</p>}
      </div>
    </Card>
  );
}

export function PageHeader({ title, subtitle, right, breadcrumb }: { title: string; subtitle?: string; right?: ReactNode; breadcrumb?: ReactNode }) {
  return (
    <div className="mb-6">
      {breadcrumb && <div className="mb-2 text-xs text-[var(--muted)] flex items-center gap-1.5">{breadcrumb}</div>}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>{title}</h1>
          {subtitle && <p className="text-sm text-[var(--muted)] mt-1 max-w-3xl">{subtitle}</p>}
        </div>
        {right && <div className="flex items-center gap-2">{right}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="py-14 px-6 text-center border border-dashed border-[var(--border)] rounded-[var(--radius)] bg-[var(--surface)]">
      <div className="mx-auto w-12 h-12 rounded-full bg-[var(--surface-2)] text-[var(--muted)] flex items-center justify-center mb-4">{icon}</div>
      <h3 className="text-base font-semibold mb-1">{title}</h3>
      <p className="text-sm text-[var(--muted)] max-w-md mx-auto mb-4">{body}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-[var(--surface-2)]', className)} />;
}

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-auto border border-[var(--border)] rounded-[var(--radius)] bg-[var(--surface)]">{children}</div>;
}
