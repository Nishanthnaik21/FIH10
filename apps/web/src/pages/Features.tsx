import { useState } from 'react';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Select, Badge } from '@/components/ui/Button';
import { mockDatasets } from '@/data/mock';
import { formatDate, cn } from '@/lib/utils';
import { Play, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const catalog = [
  { cat: 'Volume & Velocity', items: [['txn_count_7d','Transaction count in 7d window','7d','int'],['txn_count_30d','Transaction count in 30d window','30d','int'],['total_credit_30d','Sum of inbound credits','30d','float'],['burst_velocity_24h','Max txns in any 24h window','24h','int']] },
  { cat: 'Pass-through / Layering', items: [['in_out_ratio_7d','Credit-to-debit ratio','7d','float'],['pass_through_score_7d','Pass-through layering score','7d','float'],['avg_hold_time_hours','Average holding time before debit','30d','float']] },
  { cat: 'Network / Counterparty', items: [['unique_creditors_30d','Distinct inbound counterparties','30d','int'],['unique_debitors_7d','Distinct outbound counterparties','7d','int'],['fan_in_30d','Inbound counterparty fan-in','30d','int'],['fan_out_7d','Outbound counterparty fan-out','7d','int']] },
  { cat: 'Temporal & Behavioral', items: [['night_txn_share_30d','Share of txns in night window','30d','float'],['weekend_txn_share','Share of txns on weekends','30d','float'],['dormancy_days','Days dormant before burst','lifetime','int']] },
  { cat: 'Account & Customer', items: [['account_age_days','Account age in days','lifetime','int'],['kyc_completeness','KYC completeness ratio','lifetime','float'],['salary_credit_flag','Has regular salary credits','90d','bool']] },
];

export function FeaturesPage() {
  const [dataset, setDataset] = useState(mockDatasets[1].id);
  const [mode, setMode] = useState('sampled');
  const [running, setRunning] = useState(false);
  const [runs, setRuns] = useState([
    { id: 'fr-13', dataset: 'D5 Lite Sample', config: 'features-v3', mode: 'sampled', status: 'completed', rows: 142016, duration: '42m 10s', at: '2026-12-02T13:42:00Z' },
    { id: 'fr-12', dataset: 'D5 Lite Sample', config: 'features-v2', mode: 'sampled', status: 'completed', rows: 142016, duration: '39m 04s', at: '2026-11-26T10:12:00Z' },
  ]);

  const run = () => {
    setRunning(true);
    setTimeout(() => {
      setRuns(r => [{ id: 'fr-' + Math.floor(Math.random()*90+10), dataset: mockDatasets.find(d=>d.id===dataset)?.name || dataset, config: 'features-v3', mode, status: 'completed', rows: 142016, duration: '41m 55s', at: new Date().toISOString() }, ...r]);
      setRunning(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Feature Pipeline" subtitle="Configure windows, inspect the feature catalog, and run feature generation jobs." right={<Link to="/configs/features"><Button variant="secondary"><Settings2 size={14}/> Feature config</Button></Link>} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-1">
          <CardHeader title="Active feature config" subtitle="features-v3 (active)" />
          <div className="space-y-3 text-sm">
            {[['Windows','7d, 30d, 90d, lifetime'],['Night hours','22:00 – 05:59'],['Pass-through windows','7d, 30d'],['Burst window','24h'],['Dormancy lookback','90d']].map(([k,v])=>(
              <div key={k} className="flex justify-between gap-4 py-2 border-b border-[var(--border)] last:border-0"><span className="text-[var(--muted)]">{k}</span><span className="font-medium text-right">{v}</span></div>
            ))}
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Run feature pipeline" subtitle="Select a dataset and config version. Runs execute in the Python service." />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block text-sm"><span className="font-medium">Dataset</span>
              <Select value={dataset} onChange={e=>setDataset(e.target.value)} className="mt-1 w-full">{mockDatasets.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</Select>
            </label>
            <label className="block text-sm"><span className="font-medium">Config version</span>
              <Select className="mt-1 w-full"><option>features-v3 (active)</option><option>features-v2</option></Select>
            </label>
            <label className="block text-sm"><span className="font-medium">Run mode</span>
              <Select value={mode} onChange={e=>setMode(e.target.value)} className="mt-1 w-full"><option value="sampled">Sampled</option><option value="full">Full</option></Select>
            </label>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button variant="primary" onClick={run} disabled={running}><Play size={14}/>{running ? 'Starting…' : 'Run Feature Pipeline'}</Button>
            <span className="text-xs text-[var(--muted)]">Output is versioned and linked to the config + dataset.</span>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Feature catalog" subtitle="Features generated per account. Values shown come from the active feature config." />
        <div className="space-y-5">
          {catalog.map(group => (
            <div key={group.cat}>
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-2">{group.cat}</div>
              <div className="overflow-auto border border-[var(--border)] rounded-lg">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs text-[var(--muted)] bg-[var(--surface-2)] border-b border-[var(--border)]">
                    <th className="py-2 px-3 font-medium">Feature</th><th className="py-2 px-3 font-medium">Description</th><th className="py-2 px-3 font-medium">Window</th><th className="py-2 px-3 font-medium">Type</th>
                  </tr></thead>
                  <tbody>{group.items.map(([name,desc,win,type]) => (
                    <tr key={name} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-2 px-3 font-mono text-xs">{name}</td><td className="py-2 px-3 text-[var(--muted)]">{desc}</td><td className="py-2 px-3"><Badge tone="neutral">{win}</Badge></td><td className="py-2 px-3 text-xs text-[var(--muted)]">{type}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Feature run history" />
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Run</th><th className="py-2 pr-4">Dataset</th><th className="py-2 pr-4">Config</th><th className="py-2 pr-4">Mode</th><th className="py-2 pr-4">Rows</th><th className="py-2 pr-4">Duration</th><th className="py-2 pr-4">Status</th><th className="py-2">Completed</th></tr></thead>
            <tbody>{runs.map(r => (
              <tr key={r.id} className="border-b border-[var(--border)] last:border-0">
                <td className="py-2.5 pr-4 font-mono text-xs">{r.id}</td><td className="py-2.5 pr-4">{r.dataset}</td><td className="py-2.5 pr-4 font-mono text-xs">{r.config}</td>
                <td className="py-2.5 pr-4 capitalize">{r.mode}</td><td className="py-2.5 pr-4 tabular-nums">{r.rows.toLocaleString()}</td><td className="py-2.5 pr-4">{r.duration}</td>
                <td className="py-2.5 pr-4"><span className={cn('text-xs font-medium', r.status==='completed'?'text-emerald-700':'text-amber-700')}>{r.status}</span></td>
                <td className="py-2.5 text-xs text-[var(--muted)]">{formatDate(r.at)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
