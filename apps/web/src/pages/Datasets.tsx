import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { PageHeader, Card, CardHeader, EmptyState } from '@/components/ui/Card';
import { Button, Input, Select, Badge } from '@/components/ui/Button';
import { mockDatasets, mockProfiles } from '@/data/mock';
import { formatDate, cn } from '@/lib/utils';
import { Database, Plus, Play, FileBarChart, AlertCircle } from 'lucide-react';

export function DatasetsPage() {
  const navigate = useNavigate();
  const [showNew, setShowNew] = useState(false);
  const [datasets, setDatasets] = useState(mockDatasets);
  const [form, setForm] = useState({ name: '', type: 'D5', version: '', path: '', sampled: false, notes: '' });
  const [q, setQ] = useState('');

  const filtered = datasets.filter(d => (d.name + d.type + d.version).toLowerCase().includes(q.toLowerCase()));
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const ds = { id: 'ds-' + Math.random().toString(36).slice(2,7), name: form.name, type: form.type as any, version: form.version, status: 'registered' as const, sampled: form.sampled, storagePath: form.path, notes: form.notes, createdAt: new Date().toISOString() };
    setDatasets([ds, ...datasets]); setShowNew(false); setForm({ name:'', type:'D5', version:'', path:'', sampled:false, notes:'' });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Datasets" subtitle="Register, profile, and manage data sources for training and scoring." right={<Button variant="primary" onClick={() => setShowNew(true)}><Plus size={16} /> Register dataset</Button>} />
      {showNew && (
        <Card>
          <CardHeader title="Register dataset" subtitle="Register a storage location. Large files are not uploaded through the browser." />
          <form onSubmit={create} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-sm"><span className="font-medium">Name</span><Input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-1" placeholder="D5 Lite Sample" /></label>
            <label className="block text-sm"><span className="font-medium">Type</span>
              <Select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className="mt-1 w-full">
                {['D1','D5','S5','RBIH','Other'].map(t=><option key={t} value={t}>{t}</option>)}
              </Select>
            </label>
            <label className="block text-sm"><span className="font-medium">Version</span><Input required value={form.version} onChange={e=>setForm({...form,version:e.target.value})} className="mt-1" placeholder="2026.04.01" /></label>
            <label className="block text-sm"><span className="font-medium">Storage path / URI</span><Input required value={form.path} onChange={e=>setForm({...form,path:e.target.value})} className="mt-1" placeholder="s3://muleguard/..." /></label>
            <label className="block text-sm md:col-span-2"><span className="font-medium">Notes</span><Input value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} className="mt-1" placeholder="Optional notes" /></label>
            <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={form.sampled} onChange={e=>setForm({...form,sampled:e.target.checked})} /> Mark as sampled dataset</label>
            <div className="md:col-span-2 flex gap-2 justify-end"><Button type="button" variant="ghost" onClick={()=>setShowNew(false)}>Cancel</Button><Button type="submit" variant="primary">Register</Button></div>
          </form>
        </Card>
      )}
      <Card pad={false}>
        <div className="p-4 border-b border-[var(--border)] flex gap-3 items-center justify-between flex-wrap">
          <Input placeholder="Search datasets..." value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs" />
          <span className="text-xs text-[var(--muted)]">{filtered.length} datasets</span>
        </div>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]">
              <th className="py-3 px-4 font-medium">Name</th><th className="py-3 px-4 font-medium">Type</th><th className="py-3 px-4 font-medium">Version</th>
              <th className="py-3 px-4 font-medium">Sampled</th><th className="py-3 px-4 font-medium">Status</th><th className="py-3 px-4 font-medium">Last profiled</th><th className="py-3 px-4 font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                  <td className="py-3 px-4"><button className="font-medium text-[var(--text)] hover:text-[var(--teal)] text-left" onClick={()=>navigate(`/datasets/${d.id}`)}>{d.name}</button><div className="text-xs text-[var(--muted)] font-mono mt-0.5">{d.storagePath}</div></td>
                  <td className="py-3 px-4"><Badge tone="neutral">{d.type}</Badge></td>
                  <td className="py-3 px-4 font-mono text-xs">{d.version}</td>
                  <td className="py-3 px-4">{d.sampled ? <Badge tone="amber">Sampled</Badge> : <Badge tone="teal">Full</Badge>}</td>
                  <td className="py-3 px-4"><span className={cn('text-xs font-medium capitalize', d.status==='profiled'?'text-emerald-700':d.status==='profiling'?'text-blue-700':d.status==='error'?'text-red-700':'text-slate-600')}>{d.status}</span></td>
                  <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(d.lastProfiledAt)}</td>
                  <td className="py-3 px-4"><div className="flex gap-2"><Button size="sm" variant="ghost" onClick={()=>navigate(`/datasets/${d.id}`)}>View</Button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="p-10"><EmptyState icon={<Database size={22} />} title="No datasets" body="Register a dataset location to begin profiling and feature generation." action={<Button variant="primary" onClick={()=>setShowNew(true)}>Register dataset</Button>} /></div>}
        </div>
      </Card>
    </div>
  );
}

export function DatasetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const ds = mockDatasets.find(d => d.id === id) || mockDatasets[0];
  const profile = mockProfiles[ds.id];
  const [tab, setTab] = useState('overview');
  const [profiling, setProfiling] = useState(false);
  const [profileState, setProfileState] = useState(profile);

  const runProfile = () => { setProfiling(true); setTimeout(()=>{ setProfiling(false); setProfileState(mockProfiles['ds-1']); }, 1500); };

  return (
    <div className="space-y-6">
      <PageHeader title={ds.name} subtitle={`${ds.type} · ${ds.version} · ${ds.storagePath}`}
        breadcrumb={<><Link to="/datasets" className="hover:underline">Datasets</Link><span>/</span><span>{ds.name}</span></>}
        right={<><Button variant="secondary" onClick={()=>navigate('/features')}><Play size={14}/> Run Feature Pipeline</Button><Button variant="primary" onClick={runProfile} disabled={profiling}><FileBarChart size={14}/>{profiling?'Profiling…':'Run Profiling'}</Button></>} />
      <div className="flex gap-2 flex-wrap">
        <Badge tone={ds.sampled?'amber':'teal'}>{ds.sampled?'Sampled':'Full'}</Badge>
        <Badge tone="neutral">{ds.status}</Badge>
        <span className="text-xs text-[var(--muted)] self-center">Last profiled: {formatDate(ds.lastProfiledAt)}</span>
      </div>
      <div className="flex gap-1 border-b border-[var(--border)]">
        {['overview','labels','transactions','jobs'].map(t => (
          <button key={t} onClick={()=>setTab(t)} className={cn('px-3 py-2.5 text-sm font-medium border-b-2 -mb-px capitalize', tab===t?'border-[var(--teal)] text-[var(--teal)]':'border-transparent text-[var(--muted)] hover:text-[var(--text)]')}>{t}</button>
        ))}
      </div>
      {profiling && <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800 flex items-center gap-2"><span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /> Profiling dataset… computing shapes, missingness, and label distribution.</div>}
      {!profileState && !profiling && <EmptyState icon={<AlertCircle size={22} />} title="Not yet profiled" body="Run profiling to compute table shapes, missing values, and label distribution." action={<Button variant="primary" onClick={runProfile}>Run Profiling</Button>} />}
      {profileState && tab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Table shapes" subtitle="Rows and columns per table" />
            <table className="w-full text-sm"><thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Table</th><th className="py-2 pr-4">Rows</th><th className="py-2">Columns</th></tr></thead>
              <tbody>{profileState.tableShapes.map(t => <tr key={t.name} className="border-b border-[var(--border)] last:border-0"><td className="py-2 pr-4 font-mono text-xs">{t.name}</td><td className="py-2 pr-4 tabular-nums">{t.rows.toLocaleString()}</td><td className="py-2 tabular-nums">{t.columns}</td></tr>)}</tbody>
            </table>
          </Card>
          <Card>
            <CardHeader title="Missing values" subtitle="Highest missingness columns" />
            <div className="space-y-3">{profileState.missingValues.map(m => (
              <div key={m.column}><div className="flex justify-between text-xs mb-1"><span className="font-mono text-[var(--text)]">{m.column}</span><span className="text-[var(--muted)]">{m.pct}%</span></div><div className="h-2 bg-[var(--surface-2)] rounded-full overflow-hidden"><div className="h-full bg-amber-500 rounded-full" style={{width:`${Math.min(m.pct,100)}%`}} /></div></div>
            ))}</div>
          </Card>
          <Card>
            <CardHeader title="Entity counts" />
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[var(--surface-2)]"><div className="text-xs text-[var(--muted)]">Unique accounts</div><div className="text-2xl font-semibold mt-1 tabular-nums" style={{fontFamily:'Space Grotesk'}}>{profileState.uniqueAccounts.toLocaleString()}</div></div>
              <div className="p-4 rounded-lg bg-[var(--surface-2)]"><div className="text-xs text-[var(--muted)]">Unique customers</div><div className="text-2xl font-semibold mt-1 tabular-nums" style={{fontFamily:'Space Grotesk'}}>{profileState.uniqueCustomers.toLocaleString()}</div></div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Memory" />
            <div className="p-4 rounded-lg bg-[var(--surface-2)]"><div className="text-xs text-[var(--muted)]">Estimated memory</div><div className="text-2xl font-semibold mt-1 tabular-nums" style={{fontFamily:'Space Grotesk'}}>{profileState.memoryMb.toLocaleString()} MB</div></div>
          </Card>
        </div>
      )}
      {profileState && tab === 'labels' && (
        <Card className="max-w-xl">
          <CardHeader title="Label distribution" subtitle="is_mule distribution" />
          <div className="space-y-4">
            {profileState.labelDistribution.map(l => (
              <div key={l.label} className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)]">
                <div><div className="font-medium">{l.label}</div><div className="text-xs text-[var(--muted)] mt-0.5">{l.pct}%</div></div>
                <div className="text-xl font-semibold tabular-nums" style={{fontFamily:'Space Grotesk'}}>{l.count.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
      {profileState && tab === 'transactions' && (
        <Card className="max-w-xl">
          <CardHeader title="Transaction coverage" />
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[var(--surface-2)]"><div className="text-xs text-[var(--muted)]">Date range</div><div className="text-sm font-medium mt-1">{profileState.dateRange.min} → {profileState.dateRange.max}</div></div>
            <div className="p-4 rounded-lg bg-[var(--surface-2)]"><div className="text-xs text-[var(--muted)]">Labeled-account transactions</div><div className="text-xl font-semibold mt-1 tabular-nums" style={{fontFamily:'Space Grotesk'}}>{profileState.labeledTransactionCount.toLocaleString()}</div></div>
          </div>
        </Card>
      )}
      {tab === 'jobs' && (
        <Card>
          <CardHeader title="Profiling jobs" subtitle="History for this dataset" />
          <div className="text-sm text-[var(--muted)]">Latest job: profile completed {formatDate(ds.lastProfiledAt)}. Job logs are available in Monitoring.</div>
        </Card>
      )}
    </div>
  );
}
