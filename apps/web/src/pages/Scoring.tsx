import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, CardHeader, EmptyState } from '@/components/ui/Card';
import { Button, Input, Badge } from '@/components/ui/Button';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { mockAccounts, mockModels } from '@/data/mock';
import { formatDate, riskFromScore, cn } from '@/lib/utils';
import { useAppStore } from '@/store/app';
import { Upload, Search, AlertTriangle, Download, FileUp } from 'lucide-react';

export function ScoringPage() {
  const navigate = useNavigate();
  const config = useAppStore(s => s.config);
  const active = mockModels.find(m => m.status === 'active');
  const [tab, setTab] = useState<'single'|'batch'>('single');
  const [accountId, setAccountId] = useState('ACC-1002847193');
  const [result, setResult] = useState<typeof mockAccounts[0] | null>(null);
  const [error, setError] = useState('');
  const [batchFile, setBatchFile] = useState<string | null>(null);
  const [batchJobs, setBatchJobs] = useState([
    { id: 'batch-22', file: 'accounts_batch_dec04.csv', status: 'completed', rows: 1240, failed: 3, at: '2026-12-04T07:58:22Z' },
    { id: 'batch-21', file: 'high_priority_review.csv', status: 'completed', rows: 180, failed: 0, at: '2026-12-03T11:20:00Z' },
  ]);

  const score = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = mockAccounts.find(a => a.accountId.toLowerCase() === accountId.toLowerCase());
    if (!found) { setError('Account not found in scored store. For a live deployment this would call POST /v1/score/account.'); setResult(null); return; }
    setResult(found);
  };

  const runBatch = () => {
    if (!batchFile) return;
    setBatchJobs(j => [{ id: 'batch-' + Math.floor(Math.random()*90+10), file: batchFile, status: 'completed', rows: 250, failed: 0, at: new Date().toISOString() }, ...j]);
    setBatchFile(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Scoring Workbench" subtitle="Score a single account or run batch scoring through the active model." right={<div className="text-xs text-[var(--muted)] bg-[var(--surface)] border border-[var(--border)] px-3 py-2 rounded-lg">Active model: <span className="font-semibold text-[var(--text)]">{active?.version || 'None'}</span></div>} />
      {!active && <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm flex items-center gap-2"><AlertTriangle size={16}/> No active model. Promote a model before scoring.</div>}
      <div className="flex gap-1 border-b border-[var(--border)]">
        {(['single','batch'] as const).map(t => <button key={t} onClick={()=>setTab(t)} className={cn('px-4 py-2.5 text-sm font-medium border-b-2 -mb-px capitalize', tab===t?'border-[var(--teal)] text-[var(--teal)]':'border-transparent text-[var(--muted)]')}>{t} scoring</button>)}
      </div>

      {tab === 'single' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Score an account" subtitle="Enter an account ID. The Python service computes features and returns score + SHAP reasons." />
            <form onSubmit={score} className="space-y-4">
              <label className="block text-sm"><span className="font-medium">Account ID</span><Input value={accountId} onChange={e=>setAccountId(e.target.value)} className="mt-1 font-mono" placeholder="ACC-..." /></label>
              <Button type="submit" variant="primary" disabled={!active}><Search size={14}/> Score account</Button>
            </form>
            {error && <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">{error}</div>}
            <div className="mt-6 pt-4 border-t border-[var(--border)]">
              <div className="text-xs text-[var(--muted)] mb-2">Sample accounts</div>
              <div className="flex flex-wrap gap-2">{mockAccounts.slice(0,5).map(a => <button key={a.accountId} onClick={()=>setAccountId(a.accountId)} className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface-2)] text-xs font-mono hover:border-[var(--teal)]">{a.accountId}</button>)}</div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Result" subtitle={result ? `Scored by ${result.modelVersion}` : 'Run a score to see results'} />
            {!result && <EmptyState icon={<Search size={22}/>} title="No score yet" body="Score an account to see the mule score, risk level, and top SHAP reasons." />}
            {result && (
              <div className="space-y-5">
                <div className="flex items-center gap-6">
                  <div className="relative w-28 h-28 rounded-full flex items-center justify-center" style={{ background: `conic-gradient(${riskFromScore(result.score, config).color} ${result.score*3.6}deg, var(--surface-2) 0deg)` }}>
                    <div className="w-20 h-20 rounded-full bg-[var(--surface)] flex flex-col items-center justify-center">
                      <div className="text-2xl font-bold tabular-nums" style={{fontFamily:'Space Grotesk'}}>{result.score}</div>
                      <div className="text-[10px] text-[var(--muted)] uppercase">/ 100</div>
                    </div>
                  </div>
                  <div>
                    <RiskBadge score={result.score} level={result.riskLevel} />
                    <div className="mt-3 text-sm"><span className="text-[var(--muted)]">Recommended action: </span><span className="font-medium">{riskFromScore(result.score, config).action}</span></div>
                    <div className="mt-1 text-sm text-[var(--muted)]">Account: <span className="font-mono text-[var(--text)]">{result.accountId}</span></div>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-2">Top 5 SHAP reasons</div>
                  <div className="space-y-2">
                    {result.topReasons.map(r => (
                      <div key={r.feature} className="flex items-center gap-3 text-sm">
                        <span className="font-mono text-xs w-48 truncate text-[var(--muted)]">{r.feature}</span>
                        <div className="flex-1 h-2 bg-[var(--surface-2)] rounded-full overflow-hidden">
                          <div className={cn('h-full rounded-full', r.direction==='up' ? 'bg-red-400' : 'bg-teal-400')} style={{width:`${Math.min(Math.abs(r.shap)*300,100)}%`}} />
                        </div>
                        <span className={cn('text-xs tabular-nums w-14 text-right', r.direction==='up'?'text-red-600':'text-teal-600')}>{r.direction==='up'?'+':''}{r.shap.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="primary" onClick={()=>navigate(`/accounts/${result.accountId}`)}>View full account</Button>
                  <Button variant="secondary" onClick={()=>navigate(`/cases?createFrom=account&entity=${result.accountId}`)}>Create case</Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'batch' && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Batch scoring" subtitle="Upload a CSV/Parquet of account IDs to Supabase Storage. The Python service scores them asynchronously." />
            <div className="flex flex-col md:flex-row gap-4 items-start">
              <label className="flex-1 block">
                <div className="border border-dashed border-[var(--border)] rounded-xl p-8 text-center bg-[var(--surface-2)] hover:border-[var(--teal)] transition-colors cursor-pointer">
                  <FileUp size={28} className="mx-auto text-[var(--muted)] mb-3" />
                  <div className="text-sm font-medium">{batchFile || 'Drop CSV / Parquet here or click to select'}</div>
                  <div className="text-xs text-[var(--muted)] mt-1">Account ID column required. Max handled via storage upload.</div>
                  <input type="file" className="hidden" accept=".csv,.parquet" onChange={e=>setBatchFile(e.target.files?.[0]?.name || null)} />
                </div>
              </label>
              <div className="w-full md:w-64 space-y-3">
                <div className="text-sm"><span className="text-[var(--muted)]">Model:</span> <span className="font-medium">{active?.version}</span></div>
                <div className="text-sm"><span className="text-[var(--muted)]">Output:</span> <span className="font-medium">Scored CSV + DB rows</span></div>
                <Button variant="primary" onClick={runBatch} disabled={!batchFile || !active} className="w-full"><Upload size={14}/> Run Batch</Button>
              </div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Batch jobs" />
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Job</th><th className="py-2 pr-4">File</th><th className="py-2 pr-4">Rows</th><th className="py-2 pr-4">Failed</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Completed</th><th className="py-2">Actions</th></tr></thead>
                <tbody>{batchJobs.map(j => (
                  <tr key={j.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-3 pr-4 font-mono text-xs">{j.id}</td><td className="py-3 pr-4">{j.file}</td><td className="py-3 pr-4 tabular-nums">{j.rows.toLocaleString()}</td>
                    <td className="py-3 pr-4">{j.failed > 0 ? <span className="text-amber-700 font-medium">{j.failed}</span> : <span className="text-[var(--muted)]">0</span>}</td>
                    <td className="py-3 pr-4"><Badge tone="green">{j.status}</Badge></td><td className="py-3 pr-4 text-xs text-[var(--muted)]">{formatDate(j.at)}</td>
                    <td className="py-3"><Button size="sm" variant="ghost"><Download size={14}/> Download</Button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export function BatchJobPage() { return <ScoringPage />; }
