import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Input, Select, Badge, Tabs } from '@/components/ui/Button';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { mockApks } from '@/data/mock';
import { formatDate, shortHash } from '@/lib/utils';
import { Upload, FileUp, Copy, Sparkles, Plus } from 'lucide-react';
import { useAppStore } from '@/store/app';

export function ApkLibraryPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [risk, setRisk] = useState('all');
  const filtered = mockApks.filter(a => {
    if (q && !(a.packageName + a.sha256).toLowerCase().includes(q.toLowerCase())) return false;
    if (risk !== 'all' && a.riskLevel !== risk) return false;
    return true;
  });
  return (
    <div className="space-y-6">
      <PageHeader title="APK Library" subtitle="Analyzed APKs with risk scores, permissions, and extracted indicators." right={<Button variant="primary" onClick={()=>navigate('/apk/upload')}><Upload size={14}/> Analyze APK</Button>} />
      <Card pad={false}>
        <div className="p-4 border-b border-[var(--border)] flex gap-3 flex-wrap items-center">
          <Input placeholder="Search package / hash..." value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs" />
          <Select value={risk} onChange={e=>setRisk(e.target.value)}><option value="all">All risk levels</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></Select>
          <span className="ml-auto text-xs text-[var(--muted)]">{filtered.length} APKs</span>
        </div>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]">
              <th className="py-3 px-4">SHA256</th><th className="py-3 px-4">Package</th><th className="py-3 px-4">Version</th><th className="py-3 px-4">Risk</th><th className="py-3 px-4">IOCs</th><th className="py-3 px-4">Campaign</th><th className="py-3 px-4">Analyzed</th><th className="py-3 px-4">Status</th>
            </tr></thead>
            <tbody>{filtered.map(a => (
              <tr key={a.sha256} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] cursor-pointer" onClick={()=>navigate(`/apk/${a.sha256}`)}>
                <td className="py-3 px-4 font-mono text-xs">{shortHash(a.sha256, 16)}</td>
                <td className="py-3 px-4 font-medium">{a.packageName}</td>
                <td className="py-3 px-4 text-[var(--muted)]">{a.version}</td>
                <td className="py-3 px-4"><RiskBadge score={a.riskScore} level={a.riskLevel} /></td>
                <td className="py-3 px-4 tabular-nums">{a.iocCount}</td>
                <td className="py-3 px-4 font-mono text-xs text-[var(--muted)]">{a.campaignFingerprint}</td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(a.analyzedAt)}</td>
                <td className="py-3 px-4"><Badge tone={a.status==='completed'?'green':a.status==='failed'?'red':'amber'}>{a.status}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function ApkUploadPage() {
  const navigate = useNavigate();
  const serviceUrl = useAppStore(s => s.serviceUrl);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const submit = async () => {
    if (!files.length) return;
    setSubmitting(true); setError(''); setResult(null);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('files', f));
      const raw = (serviceUrl || (import.meta.env.VITE_PYTHON_SERVICE_URL as string) || '').trim();
      const isHttp = /^https?:\/\//i.test(raw) || raw.startsWith('/');
      if (!isHttp) throw new Error('Python service URL is not configured. Set it in Settings.');
      const base = raw.replace(/\/$/, '');
      const res = await fetch(`${base}/v1/analyze/apk/upload`, { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.detail || data?.error || `Upload failed (${res.status})`);
      setResult(data);
    } catch (e: any) {
      setError(e.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Analyze APK" subtitle="Upload APK files for static analysis. Dynamic analysis is shown only when enabled by config." breadcrumb={<><Link to="/apk" className="hover:underline">APK Library</Link><span>/</span><span>Upload</span></>} />
      <Card className="max-w-3xl">
        <CardHeader title="Upload APKs" subtitle="Files are sent to the Python service for analysis (demo stub unless real engine is deployed)." />
        {!serviceUrl && <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">Service URL not configured. Set it in Settings (or proxy via /api) so uploads reach the backend.</div>}
        <label className="block">
          <div className="border border-dashed border-[var(--border)] rounded-xl p-10 text-center bg-[var(--surface-2)] hover:border-[var(--teal)] cursor-pointer">
            <FileUp size={32} className="mx-auto text-[var(--muted)] mb-3" />
            <div className="text-sm font-medium">Drop APK files here or click to select</div>
            <div className="text-xs text-[var(--muted)] mt-1">Allowed: .apk · Max 100 MB per file (from app config)</div>
            <input type="file" accept=".apk" multiple className="hidden" onChange={e=>{ setFiles(Array.from(e.target.files||[])); setResult(null); setError(''); }} />
          </div>
        </label>
        {files.length > 0 && <div className="mt-4 space-y-2">{files.map(f=><div key={f.name} className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] text-sm"><span className="font-mono text-xs">{f.name} <span className="text-[var(--muted)]">({(f.size/1024/1024).toFixed(2)} MB)</span></span><Badge tone="neutral">Ready</Badge></div>)}</div>}
        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>}
        {result && <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          <div className="font-medium mb-1">Analysis response</div>
          <pre className="text-xs whitespace-pre-wrap font-mono">{JSON.stringify(result, null, 2)}</pre>
        </div>}
        <div className="mt-4 p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--muted)]">
          <label className="flex items-center gap-2"><input type="checkbox" checked disabled /> Static analysis (always on)</label>
          <label className="flex items-center gap-2 mt-2 opacity-60"><input type="checkbox" disabled /> Dynamic analysis (disabled by apk config)</label>
        </div>
        <div className="mt-5 flex gap-2 justify-end"><Button variant="ghost" onClick={()=>navigate('/apk')}>Back</Button><Button variant="primary" disabled={files.length===0 || submitting} onClick={submit}>{submitting?'Analyzing…':'Start analysis'}</Button></div>
      </Card>
    </div>
  );
}

export function ApkDetailPage() {
  const { sha256 } = useParams();
  const navigate = useNavigate();
  const a = mockApks.find(x => x.sha256 === sha256) || mockApks[0];
  const [tab, setTab] = useState('summary');
  const [revealed, setRevealed] = useState(false);
  const [aiBrief, setAiBrief] = useState('');
  const copy = (v: string) => navigator.clipboard?.writeText(v);

  return (
    <div className="space-y-6">
      <PageHeader title={a.packageName} subtitle={`v${a.version} · analyzed ${formatDate(a.analyzedAt)}`}
        breadcrumb={<><Link to="/apk" className="hover:underline">APK Library</Link><span>/</span><span className="font-mono">{shortHash(a.sha256,16)}</span></>}
        right={<><Button variant="secondary" onClick={()=>{copy(a.sha256)}}><Copy size={14}/> Copy hash</Button><Button variant="secondary" onClick={()=>setAiBrief(`AI-generated threat brief: ${a.packageName} (risk ${a.riskScore}/100, ${a.riskLevel}) exhibits mule-enablement indicators. Dangerous capabilities include ${a.permissions.filter(p=>p.dangerous).slice(0,4).map(p=>p.capability).join(', ')}. Extracted IOCs include ${a.iocs.slice(0,3).map(i=>i.value).join(', ')}. The campaign fingerprint ${a.campaignFingerprint} links this sample to related infrastructure. Recommended: block IOC set, escalate to fraud ops, and correlate with linked mule accounts.`)}><Sparkles size={14}/> AI Brief</Button><Button variant="primary" onClick={()=>navigate(`/cases?createFrom=apk&entity=${a.sha256}`)}><Plus size={14}/> Create Case</Button></>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Risk score</div><div className="mt-2 flex items-center gap-3"><span className="text-3xl font-semibold" style={{fontFamily:'Space Grotesk', color:'#D7263D'}}>{a.riskScore}</span><RiskBadge level={a.riskLevel} /></div></Card>
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">IOCs</div><div className="mt-2 text-3xl font-semibold" style={{fontFamily:'Space Grotesk'}}>{a.iocCount}</div></Card>
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Campaign</div><div className="mt-2 text-lg font-semibold font-mono">{a.campaignFingerprint}</div></Card>
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Certificate</div><div className="mt-2 text-sm font-semibold">{a.certificate.debugSigned ? <span className="text-red-600">Debug signed</span> : <span className="text-emerald-700">Non-debug</span>}</div><div className="text-xs text-[var(--muted)] mt-1">{a.certificate.anomalies.length} anomalies</div></Card>
      </div>
      {aiBrief && <Card><CardHeader title="AI threat brief" subtitle="AI-generated. Review before sharing." /><p className="text-sm leading-relaxed">{aiBrief}</p></Card>}
      <Tabs tabs={[{id:'summary',label:'Summary'},{id:'permissions',label:'Permissions & Capabilities'},{id:'components',label:'Components'},{id:'iocs',label:'IOCs'},{id:'strings',label:'Strings'},{id:'certificate',label:'Certificate'},{id:'linkage',label:'Linkage'}]} value={tab} onChange={setTab} />

      {tab === 'summary' && <Card><CardHeader title="Risk score breakdown" subtitle="Every point is traceable to a configured rule and weight." />
        <div className="space-y-2">{a.riskBreakdown.map(r => (
          <div key={r.rule} className="flex items-center gap-4 p-3 rounded-lg border border-[var(--border)]">
            <div className="w-10 text-right font-semibold text-sm tabular-nums text-[#D7263D]">+{r.weight}</div>
            <div className="flex-1"><div className="text-sm font-medium">{r.rule}</div><div className="text-xs text-[var(--muted)] mt-0.5">{r.evidence}</div></div>
          </div>
        ))}</div>
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex justify-between text-sm"><span className="text-[var(--muted)]">Total</span><span className="font-semibold">{a.riskScore} / 100</span></div>
      </Card>}

      {tab === 'permissions' && <Card><CardHeader title="Dangerous permissions" />
        <table className="w-full text-sm"><thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Permission</th><th className="py-2 pr-4">Capability</th><th className="py-2">Dangerous</th></tr></thead>
          <tbody>{a.permissions.map(p=>(<tr key={p.name} className="border-b border-[var(--border)] last:border-0"><td className="py-2 pr-4 font-mono text-xs">{p.name}</td><td className="py-2 pr-4"><Badge tone={p.dangerous?'red':'neutral'}>{p.capability}</Badge></td><td className="py-2">{p.dangerous ? <span className="text-red-600 text-xs font-medium">Yes</span> : <span className="text-[var(--muted)] text-xs">No</span>}</td></tr>))}</tbody>
        </table>
      </Card>}

      {tab === 'components' && <Card><CardHeader title="Manifest components" />
        <table className="w-full text-sm"><thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Name</th><th className="py-2 pr-4">Type</th><th className="py-2">Exported</th></tr></thead>
          <tbody>{a.components.map(c=>(<tr key={c.name} className="border-b border-[var(--border)] last:border-0"><td className="py-2 pr-4 font-mono text-xs">{c.name}</td><td className="py-2 pr-4 capitalize">{c.type}</td><td className="py-2">{c.exported ? <span className="text-amber-700 text-xs font-medium">Exported</span> : <span className="text-[var(--muted)] text-xs">No</span>}</td></tr>))}</tbody>
        </table>
      </Card>}

      {tab === 'iocs' && <Card><CardHeader title="Indicators of compromise" subtitle="Secrets are masked by default." right={<Button size="sm" variant="secondary" onClick={()=>setRevealed(r=>!r)}>{revealed?'Mask':'Reveal'} secrets</Button>} />
        <table className="w-full text-sm"><thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Value</th><th className="py-2">Actions</th></tr></thead>
          <tbody>{a.iocs.map((ioc, i)=>(<tr key={i} className="border-b border-[var(--border)] last:border-0"><td className="py-2 pr-4"><Badge tone="neutral">{ioc.type}</Badge></td><td className="py-2 pr-4 font-mono text-xs break-all">{(ioc.masked && !revealed) ? ioc.masked : ioc.value}</td><td className="py-2"><div className="flex gap-2"><button className="text-xs text-[var(--teal)] hover:underline" onClick={()=>copy(ioc.value)}>Copy</button><button className="text-xs text-[var(--teal)] hover:underline" onClick={()=>navigate(`/iocs?value=${encodeURIComponent(ioc.value)}`)}>Pivot</button></div></td></tr>))}</tbody>
        </table>
      </Card>}

      {tab === 'strings' && <Card><CardHeader title="Suspicious strings" />
        <div className="flex flex-wrap gap-2">{a.suspiciousStrings.map(s=><span key={s} className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono">{s}</span>)}</div>
      </Card>}

      {tab === 'certificate' && <Card><CardHeader title="Certificate" />
        <div className="space-y-3 text-sm">{[['Subject',a.certificate.subject],['Issuer',a.certificate.issuer],['Debug signed',a.certificate.debugSigned?'Yes':'No'],['Anomalies',a.certificate.anomalies.join(', ') || 'None']].map(([k,v])=>(<div key={String(k)} className="flex justify-between gap-4 py-2 border-b border-[var(--border)] last:border-0"><span className="text-[var(--muted)]">{k}</span><span className="font-medium text-right">{String(v)}</span></div>))}</div>
      </Card>}

      {tab === 'linkage' && <Card><CardHeader title="Linkage" subtitle="Synthetic linkage — generated from configurable rules." />
        <div className="space-y-3 text-sm">
          <div className="flex gap-2"><Badge tone="red">Synthetic linkage</Badge><Badge tone="neutral">Campaign {a.campaignFingerprint}</Badge></div>
          <p className="text-[var(--muted)]">This APK is linked to campaign <span className="font-mono text-[var(--text)]">{a.campaignFingerprint}</span> in the latest linkage run. Open the graph to inspect connected accounts and devices.</p>
          <Button variant="secondary" onClick={()=>navigate(`/linkage/graph?campaign=${a.campaignFingerprint}`)}>Open graph</Button>
        </div>
      </Card>}
    </div>
  );
}
