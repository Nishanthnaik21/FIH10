import { cn } from '@/lib/utils';
import type { RiskLevel } from '@/types';
import { useAppStore } from '@/store/app';
import { riskFromScore } from '@/lib/utils';
import { ShieldAlert, ShieldCheck, ShieldX, AlertTriangle } from 'lucide-react';

export function RiskBadge({ level, score, size = 'md' }: { level?: RiskLevel; score?: number; size?: 'sm' | 'md' }) {
  const cfg = useAppStore(s => s.config);
  const resolved = level ? cfg.riskLevels.find(l => l.name === level) : (typeof score === 'number' ? riskFromScore(score, cfg) : undefined);
  if (!resolved) return <span className="text-[var(--muted)]">—</span>;
  const Icon = resolved.name === 'Critical' ? ShieldX : resolved.name === 'High' ? ShieldAlert : resolved.name === 'Medium' ? AlertTriangle : ShieldCheck;
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full font-medium border', size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs')}
      style={{ color: resolved.color, backgroundColor: `color-mix(in srgb, ${resolved.color} 12%, transparent)`, borderColor: `color-mix(in srgb, ${resolved.color} 30%, transparent)` }}>
      <Icon size={size === 'sm' ? 12 : 14} />
      <span>{resolved.name}</span>
      {typeof score === 'number' && <span className="font-semibold tabular-nums">{score}</span>}
    </span>
  );
}

export function ScorePill({ score }: { score: number }) {
  const cfg = useAppStore(s => s.config);
  const level = riskFromScore(score, cfg);
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums" style={{ color: level.color }}>
      <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: level.color }} />
      {score}
    </span>
  );
}
