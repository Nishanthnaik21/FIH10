import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, CardHeader, EmptyState } from '@/components/ui/Card';
import { Button, Input, Badge } from '@/components/ui/Button';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { formatDate, riskFromScore, cn } from '@/lib/utils';
import { useAppStore } from '@/store/app';
import { Upload, Search, AlertTriangle, Download, FileUp } from 'lucide-react';

type Reason = { feature: string; value: number | string | null; shap: number; direction: string };
type ScoreResult = { account_id: string; mule_score: number; risk_level: string; top_reasons: Reason[]; model_version: string };

export function ScoringPage() {
  const navigate = useNavigate();
  const config = useAppStore(s => s.config);
  const serviceUrl = useAppStore(s => s.serviceUrl);
  const setServiceConnected = useAppStore(s => s.setServiceConnected);
  const [tab, setTab] = useState<'single'|'batch'>('single');
  const [accountId, setAccountId] = useState('ACC-1002847193');
  const [features, setFeatures] = useState<any>({
    bank_id: 'BNK_0D317PCJEW', product_family: 'SB', status: 'ACTIVE', mode_of_operation: 'SINGLE',
    upi_flag: 1, mobile_banking_flag: 1, internet_banking_flag: 1, sms_alert_flag: 1,
    txn_count: 120, total_txn_val: 950000, avg_txn_val: 7916, max_txn_val: 250000,
    reported_scams_count: 1, total_reported_scam_amt: 50000, od_limit: 0, lien_amount: 0,
    age_band: '25-34', occupation: 'SALARIED', rural_urban: 'URBAN'
  });
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [batchFile, setBatchFile] = useState<File | null>(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchJobs, setBatchJobs] = useState<any[]>([]);

  const score = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const base = (serviceUrl || 'http://127.0.0.1:8000').replace(/\/$/, '');
      const r = await fetch(base + '/v1/score/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId.trim(), features }),
      });
      if (!r.ok) throw new Error(`Scoring failed (${r.status})`);
      const data = await r.json();
      setResult(data);
      setServiceConnected(true);
    } catch (err: any) {
      setResult(null);
      setServiceConnected(false);
      setError(err?.message?.includes('fetch') ? 'Cannot reach Python service. Start backend and set correct Service URL in Settings.' : (err?.message || 'Scoring failed.'));
    } finally {
      setLoading(false);
    }
  };

  const runBatch = async () => {
    if (!batchFile) return;
    setBatchLoading(true);
    setError('');
    try {
      const text = await batchFile.text();
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const header = lines[0]?.split(',').map(h => h.trim().toLowerCase()) || [];
      const idx = header.indexOf('account_id') >= 0 ? header.indexOf('account_id') : 0;
      const ids = lines.slice(1).map(l => l.split(',')[idx]?.trim()).filter(Boolean).slice(0, 500);
      if (ids.length === 0) throw new Error('No account IDs found. CSV must include an account_id column or first column values.');
      const base = (serviceUrl || 'http://127.0.0.1:8000').replace(/\/$/, '');
      const r = await fetch(base + '/v1/score/batch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account_ids: ids }) });
      if (!r.ok) throw new Error(`Batch scoring failed (${r.status})`);
      const data = await r.json();
      setBatchJobs(j => [{ id: data.job_id, file: batchFile.name, status: data.status, rows: ids.length, failed: 0, at: new Date().toISOString(), results: data.results }, ...j]);
      setServiceConnected(true);
      setBatchFile(null);
    } catch (err: any) {
      setServiceConnected(false);
      setError(err?.message || 'Batch scoring failed.');
    } finally { setBatchLoading(false); }
  };

  const downloadBatch = (job: any) => {
    const rows = job.results || [];
    const header = 'account_id,mule_score,risk_level,model_version';
    const body = rows.map((r: any) => [r.account_id, r.mule_score, r.risk_level, r.model_version].join(',')).join('\n');
    const blob = new Blob([header + '\n' + body], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `${job.id}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Scoring Workbench" subtitle="Score an account using your provided Mule model (D1 LightGBM) via FastAPI." right={<div className="text-xs text-[var(--muted)] bg-[var(--surface)] border border-[var(--border)] px-3 py-2 rounded-lg">Model: <span className="font-semibold text-[var(--text)]">{result?.model_version || 'mule-d1-lgbm'}</span></div>} />
      <div className="flex gap-1 border-b border-[var(--border)]">
        {(['single','batch'] as const).map(t => <button key={t} onClick={()=>setTab(t)} className={cn('px-4 py-2.5 text-sm font-medium border-b-2 -mb-px capitalize', tab===t?'border-[var(--teal)] text-[var(--teal)]':'border-transparent text-[var(--muted)]')}>{t} scoring</button>)}
      </div>

      {tab === 'single' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Score an account" subtitle="Sends features to the FastAPI model endpoint and returns a real mule risk score + reasons." />
            <form onSubmit={score} className="space-y-4">
              <label className="block text-sm"><span className="font-medium">Account ID</span><Input value={accountId} onChange={e=>setAccountId(e.target.value)} className="mt-1 font-mono" placeholder="ACC-..." /></label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['txn_count','Txn count (number)'],['total_txn_val','Total txn value'],['avg_txn_val','Avg txn value'],['max_txn_val','Max txn value'],
                  ['reported_scams_count','Reported scams count'],['total_reported_scam_amt','Reported scam amount'],['od_limit','OD limit'],['lien_amount','Lien amount'],
                ].map(([k,label]) => (
                  <label key={k} className="block text-xs"><span className="text-[var(--muted)]">{label}</span>
                    <Input type="number" step="any" value={(features as any)[k] ?? 0} onChange={e=>setFeatures((f:any)=>({...f,[k]: Number(e.target.value)}))} className="mt-1" />
                  </label>
                ))}
                {[
                  ['product_family','Product family'],['status','Status'],['mode_of_operation','Mode of operation'],['age_band','Age band'],['occupation','Occupation'],['rural_urban','Rural/Urban'],
                ].map(([k,label]) => (
                  <label key={k} className="block text-xs"><span className="text-[var(--muted)]">{label}</span>
                    <Input value={(features as any)[k] ?? ''} onChange={e=>setFeatures((f:any)=>({...f,[k]: e.target.value}))} className="mt-1" />
                  </label>
                ))}
              </div>
              <div className="text-xs text-[var(--muted)]">This form maps to your provided D1 mule model schema (`models/mule_model/model.pkl` + `schema.json`).</div>
              <Button type="submit" variant="primary" disabled={loading}><Search size={14}/> {loading ? 'Scoring…' : 'Score account'}</Button>
            </form>
            {error && <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800 flex gap-2"><AlertTriangle size={16} className="shrink-0 mt-0.5"/><span>{error}</span></div>}
            <div className="mt-4 text-xs text-[var(--muted)]">Service: <span className="font-mono">{serviceUrl}</span> (change in Settings if port differs).</div>
          </Card>
          <Card>
            <CardHeader title="Result" subtitle={result ? `Scored by ${result.model_version}` : 'Run a score to see results'} />
            {!result && <EmptyState icon={<Search size={22}/>} title="No score yet" body="Submit account features to get a real model score and risk explanation." />}
            {result && (
              <div className="space-y-5">
                <div className="flex items-center gap-6">
                  <div className="relative w-28 h-28 rounded-full flex items-center justify-center" style={{ background: `conic-gradient(${riskFromScore(result.mule_score, config).color} ${result.mule_score*3.6}deg, var(--surface-2) 0deg)` }}>
                    <div className="w-20 h-20 rounded-full bg-[var(--surface)] flex flex-col items-center justify-center">
                      <div className="text-2xl font-bold tabular-nums" style={{fontFamily:'Space Grotesk'}}>{result.mule_score}</div>
                      <div className="text-[10px] text-[var(--muted)] uppercase">/ 100</div>
                    </div>
                  </div>
                  <div>
                    <RiskBadge score={result.mule_score} level={result.risk_level as any} />
                    <div className="mt-3 text-sm"><span className="text-[var(--muted)]">Recommended action: </span><span className="font-medium">{riskFromScore(result.mule_score, config).action}</span></div>
                    <div className="mt-1 text-sm text-[var(--muted)]">Account: <span className="font-mono text-[var(--text)]">{result.account_id}</span></div>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-2">Top risk reasons</div>
                  <div className="space-y-2">
                    {result.top_reasons.map(r => (
                      <div key={r.feature} className="flex items-center gap-3 text-sm">
                        <span className="font-mono text-xs w-48 truncate text-[var(--muted)]" title={r.feature}>{r.feature}</span>
                        <div className="flex-1 h-2 bg-[var(--surface-2)] rounded-full overflow-hidden">
                          <div className={cn('h-full rounded-full', r.direction==='up' ? 'bg-red-400' : 'bg-teal-500')} style={{width:`${Math.min(Math.abs(Number(r.shap))*300,100)}%`}} />
                        </div>
                        <span className="text-xs text-[var(--muted)] w-16 text-right tabular-nums">{typeof r.value === 'number' ? r.value.toFixed(2) : String(r.value ?? '')}</span>
                        <span className={cn('text-xs tabular-nums w-14 text-right', r.direction==='up'?'text-red-600':'text-teal-700')}>{r.direction==='up'?'+':''}{Number(r.shap).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="primary" onClick={()=>navigate(`/accounts/${result.account_id}`)}>Open account page</Button>
                  <Button variant="secondary" onClick={()=>navigate(`/cases?createFrom=account&entity=${result.account_id}`)}>Create case</Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'batch' && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Batch scoring" subtitle="Upload a CSV of account IDs. The backend scores them with the real model and returns results." />
            <div className="flex flex-col md:flex-row gap-4 items-start">
              <label className="flex-1 block">
                <div className="border border-dashed border-[var(--border)] rounded-xl p-8 text-center bg-[var(--surface-2)] hover:border-[var(--teal)] transition-colors cursor-pointer">
                  <FileUp size={28} className="mx-auto text-[var(--muted)] mb-3" />
                  <div className="text-sm font-medium">{batchFile?.name || 'Click to select CSV'}</div>
                  <div className="text-xs text-[var(--muted)] mt-1">CSV with an <span className="font-mono">account_id</span> column (first column also accepted).</div>
                  <input type="file" className="hidden" accept=".csv,text/csv" onChange={e=>setBatchFile(e.target.files?.[0] || null)} />
                </div>
              </label>
              <div className="w-full md:w-64 space-y-3">
                <div className="text-sm"><span className="text-[var(--muted)]">Model:</span> <span className="font-medium">{result?.model_version || 'mule-v1.0.0'}</span></div>
                <div className="text-sm"><span className="text-[var(--muted)]">Output:</span> <span className="font-medium">Scored CSV download</span></div>
                <Button variant="primary" onClick={runBatch} disabled={!batchFile || batchLoading} className="w-full"><Upload size={14}/> {batchLoading ? 'Scoring…' : 'Run batch'}</Button>
              </div>
            </div>
            {error && <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">{error}</div>}
          </Card>
          <Card>
            <CardHeader title="Batch jobs" />
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Job</th><th className="py-2 pr-4">File</th><th className="py-2 pr-4">Rows</th><th className="py-2 pr-4">Failed</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Completed</th><th className="py-2">Actions</th></tr></thead>
                <tbody>
                  {batchJobs.length === 0 && <tr><td colSpan={7} className="py-6 text-sm text-[var(--muted)]">No batch jobs yet.</td></tr>}
                  {batchJobs.map(j => (
                  <tr key={j.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-3 pr-4 font-mono text-xs">{j.id}</td><td className="py-3 pr-4">{j.file}</td><td className="py-3 pr-4 tabular-nums">{j.rows.toLocaleString()}</td>
                    <td className="py-3 pr-4"><span className="text-[var(--muted)]">0</span></td>
                    <td className="py-3 pr-4"><Badge tone="green">{j.status}</Badge></td><td className="py-3 pr-4 text-xs text-[var(--muted)]">{formatDate(j.at)}</td>
                    <td className="py-3"><Button size="sm" variant="ghost" onClick={()=>downloadBatch(j)}><Download size={14}/> Download</Button></td>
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
