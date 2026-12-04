import type { AppConfig } from '@/types';

export const defaultAppConfig: AppConfig = {
  riskLevels: [
    { name: 'Low', min: 0, max: 24, color: '#2E9E6B', action: 'Monitor' },
    { name: 'Medium', min: 25, max: 49, color: '#E5B800', action: 'Enhanced due diligence' },
    { name: 'High', min: 50, max: 74, color: '#E8702A', action: 'Hold/freeze review' },
    { name: 'Critical', min: 75, max: 100, color: '#D7263D', action: 'Escalate immediately' },
  ],
  aiEnabled: true,
  selfSignupEnabled: false,
  topN: 10,
  graphNodeLimit: 200,
  apkMaxSizeMb: 100,
  apkAllowedTypes: ['.apk'],
};

export function riskFromScore(score: number, cfg: AppConfig = defaultAppConfig) {
  const level = [...cfg.riskLevels].reverse().find(l => score >= l.min && score <= l.max) || cfg.riskLevels[0];
  return level;
}

export function formatDate(iso?: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export function shortHash(v: string, n = 12) {
  if (v.length <= n) return v;
  return v.slice(0, n) + '…';
}

export function maskId(id: string) {
  if (id.length <= 6) return '••••' + id.slice(-2);
  return id.slice(0, 3) + '••••' + id.slice(-4);
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export const roleLabels: Record<string, string> = {
  admin: 'Admin',
  ml_engineer: 'ML Engineer',
  fraud_analyst: 'Fraud Analyst',
  investigator: 'Investigator',
  viewer: 'Viewer',
};
