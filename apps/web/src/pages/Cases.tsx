import { useState } from 'react';
import { useNavigate, useParams, Link, useSearchParams } from 'react-router-dom';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Input, Select, Badge, Textarea } from '@/components/ui/Button';
import { mockCases, mockCaseNotes, mockCaseEvents, mockAccounts, mockApks, mockRings } from '@/data/mock';
import { formatDate, cn, riskFromScore, shortHash } from '@/lib/utils';
import { useAppStore } from '@/store/app';
import { Plus, Sparkles, Send, Clock, AlertTriangle } from 'lucide-react';

const columns = ['open','triage','investigating','escalated','closed'] as const;

export function CasesPage() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const [view, setView] = useState<'kanban'|'table'>('kanban');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [cases, setCases] = useState(mockCases);
  const [showNew, setShowNew] = useState(sp.get('createFrom') ? true : false);
  const [form, setForm] = useState({
    title: sp.get('createFrom') ? `Investigate ${sp.get('entity')?.slice(0,24)}` : '',
    priority: 'high',
    assignee: 'Priya Nair',
    entityType: (sp.get('createFrom') || 'account') as any,
    entityId: sp.get('entity') || '',
  });

  const filtered = cases.filter(c => {
    if (q && !(c.title + c.id + c.entityId).toLowerCase().includes(q.toLowerCase())) return false;
    if (status !== 'all' && c.status !== status) return false;
    return true;
  });

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const id = 'CASE-' + (1043 + Math.floor(Math.random()*50));
    setCases([{ id, title: form.title, status: 'open', priority: form.priority as any, assignee: form.assignee, entityType: form.entityType, entityId: form.entityId, slaDue: new Date(Date.now()+3*86400000).toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), tags: [] }, ...cases]);
    setShowNew(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Cases" subtitle="Investigations, evidence, decisions, and audit-ready outcomes." right={<Button variant="primary" onClick={()=>setShowNew(true)}><Plus size={14}/> New Case</Button>} />
      {showNew && <Card>
        <CardHeader title="Create case" />
        <form onSubmit={create} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block text-sm md:col-span-2"><span className="font-medium">Title</span><Input className="mt-1" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required /></label>
          <label className="block text-sm"><span className="font-medium">Entity type</span><Select className="mt-1 w-full" value={form.entityType} onChange={e=>setForm({...form,entityType:e.target.value as any})}><option value="account">Account</option><option value="apk">APK</option><option value="ring">Ring</option></Select></label>
          <label className="block text-sm"><span className="font-medium">Entity ID</span><Input className="mt-1 font-mono" value={form.entityId} onChange={e=>setForm({...form,entityId:e.target.value})} required /></label>
          <label className="block text-sm"><span className="font-medium">Priority</span><Select className="mt-1 w-full" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></Select></label>
          <label className="block text-sm"><span className="font-medium">Assignee</span><Select className="mt-1 w-full" value={form.assignee} onChange={e=>setForm({...form,assignee:e.target.value})}><option>Priya Nair</option><option>Karan Singh</option><option>Asha Menon</option></Select></label>
          <div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="ghost" onClick={()=>setShowNew(false)}>Cancel</Button><Button type="submit" variant="primary">Create case</Button></div>
        </form>
      </Card>}
      <div className="flex flex-wrap gap-3 items-center">
        <Input placeholder="Search cases..." value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs" />
        <Select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{columns.map(c=><option key={c} value={c}>{c}</option>)}</Select>
        <div className="ml-auto flex gap-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg p-1">
          {(['kanban','table'] as const).map(v => <button key={v} onClick={()=>setView(v)} className={cn('px-3 py-1.5 text-sm rounded-md capitalize', view===v?'bg-[var(--surface-2)] font-medium':'text-[var(--muted)]')}>{v}</button>)}
        </div>
      </div>

      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {columns.map(col => {
            const items = filtered.filter(c => c.status === col);
            return (
              <div key={col} className="bg-[var(--surface-2)]/60 rounded-xl border border-[var(--border)] min-h-[240px]">
                <div className="px-3 py-3 border-b border-[var(--border)] flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">{col}</span>
                  <span className="text-xs text-[var(--muted)] bg-[var(--surface)] px-2 py-0.5 rounded-full border border-[var(--border)]">{items.length}</span>
                </div>
                <div className="p-2 space-y-2">
                  {items.map(c => (
                    <button key={c.id} onClick={()=>navigate(`/cases/${c.id}`)} className="w-full text-left p-3 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--teal)] shadow-sm">
                      <div className="flex items-start justify-between gap-2"><span className="text-[11px] font-mono text-[var(--muted)]">{c.id}</span><Badge tone={c.priority==='critical'?'red':c.priority==='high'?'amber':'neutral'}>{c.priority}</Badge></div>
                      <div className="text-sm font-medium mt-1.5 line-clamp-2">{c.title}</div>
                      <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--muted)]"><span>{c.assignee}</span><span className={cn(new Date(c.slaDue) < new Date() && c.status!=='closed' && 'text-red-600 font-medium')}>{new Date(c.slaDue).toLocaleDateString()}</span></div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'table' && (
        <Card pad={false}>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]"><th className="py-3 px-4">Case</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Priority</th><th className="py-3 px-4">Assignee</th><th className="py-3 px-4">Entity</th><th className="py-3 px-4">SLA</th><th className="py-3 px-4">Updated</th></tr></thead>
              <tbody>{filtered.map(c => (
                <tr key={c.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] cursor-pointer" onClick={()=>navigate(`/cases/${c.id}`)}>
                  <td className="py-3 px-4"><div className="font-medium">{c.title}</div><div className="text-xs text-[var(--muted)] font-mono">{c.id}</div></td>
                  <td className="py-3 px-4 capitalize">{c.status}</td>
                  <td className="py-3 px-4"><Badge tone={c.priority==='critical'?'red':c.priority==='high'?'amber':'neutral'}>{c.priority}</Badge></td>
                  <td className="py-3 px-4">{c.assignee}</td>
                  <td className="py-3 px-4 font-mono text-xs">{c.entityType}:{shortHash(c.entityId,18)}</td>
                  <td className={cn('py-3 px-4 text-xs', new Date(c.slaDue) < new Date() && c.status!=='closed' ? 'text-red-600 font-medium' : 'text-[var(--muted)]')}>{formatDate(c.slaDue)}</td>
                  <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(c.updatedAt)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export function CaseDetailPage() {
  const { caseId } = useParams();
  const navigate = useNavigate();
  const addAudit = useAppStore(s => s.addAudit);
  const config = useAppStore(s => s.config);
  const c = mockCases.find(x => x.id === caseId) || mockCases[0];
  const [status, setStatus] = useState(c.status);
  const [notes, setNotes] = useState(mockCaseNotes.filter(n => n.caseId === c.id));
  const [note, setNote] = useState('');
  const [ai, setAi] = useState('');
  const [decision, setDecision] = useState('');
  const [rationale, setRationale] = useState('');
  const events = mockCaseEvents.filter(e => e.caseId === c.id);
  const linkedAccount = mockAccounts.find(a => a.accountId === c.entityId);
  const linkedApk = mockApks.find(a => a.sha256 === c.entityId);
  const linkedRing = mockRings.find(r => r.id === c.entityId);

  const addNote = () => { if (!note.trim()) return; setNotes(n => [...n, { id: 'cn'+Math.random(), caseId: c.id, author: 'Asha Menon', body: note, createdAt: new Date().toISOString() }]); setNote(''); };
  const closeCase = () => {
    if (!decision || !rationale.trim()) return;
    setStatus('closed');
    addAudit({ action: 'CASE_CLOSED', entity: 'case', entityId: c.id, after: `decision=${decision}` });
  };

  return (
    <div className="space-y-6">
      <PageHeader title={c.title} subtitle={`${c.id} · ${c.entityType} ${shortHash(c.entityId, 24)}`}
        breadcrumb={<><Link to="/cases" className="hover:underline">Cases</Link><span>/</span><span>{c.id}</span></>}
        right={<><Select value={status} onChange={e=>setStatus(e.target.value as any)}>{columns.map(s=><option key={s} value={s}>{s}</option>)}</Select><Button variant="primary" onClick={closeCase} disabled={status==='closed'}>Close case</Button></>} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Evidence" subtitle="Scores, SHAP reasons, IOCs, and graph snapshot attached by system." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">Entity</div><div className="font-medium mt-1 capitalize">{c.entityType}</div><div className="font-mono text-xs mt-1 break-all">{c.entityId}</div></div>
              <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">Risk</div><div className="font-medium mt-1">{linkedAccount ? `${linkedAccount.score} (${linkedAccount.riskLevel})` : linkedApk ? `${linkedApk.riskScore} (${linkedApk.riskLevel})` : linkedRing ? `${linkedRing.aggregateRisk} aggregate` : '—'}</div></div>
              <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">Recommended action</div><div className="font-medium mt-1">{linkedAccount ? riskFromScore(linkedAccount.score, config).action : linkedApk ? riskFromScore(linkedApk.riskScore, config).action : 'Review ring members'}</div></div>
            </div>
            {linkedAccount && <div className="mt-4"><div className="text-sm font-medium mb-2">Top SHAP reasons</div><div className="flex flex-wrap gap-2">{linkedAccount.topReasons.map(r=><span key={r.feature} className="px-2 py-1 rounded bg-[var(--surface-2)] border border-[var(--border)] text-xs font-mono">{r.feature}: {r.direction==='up'?'+':''}{r.shap.toFixed(2)}</span>)}</div></div>}
            {linkedApk && <div className="mt-4"><div className="text-sm font-medium mb-2">IOC snapshot</div><div className="flex flex-wrap gap-2">{linkedApk.iocs.slice(0,5).map((i,idx)=><span key={idx} className="px-2 py-1 rounded bg-[var(--surface-2)] border border-[var(--border)] text-xs font-mono">{i.type}: {i.value}</span>)}</div></div>}
            {linkedRing && <div className="mt-4 text-sm"><span className="font-medium">Ring reason:</span> <span className="text-[var(--muted)]">{linkedRing.reason}</span></div>}
            <div className="mt-4 flex gap-2">
              {linkedAccount && <Button size="sm" variant="secondary" onClick={()=>navigate(`/accounts/${linkedAccount.accountId}`)}>Open account</Button>}
              {linkedApk && <Button size="sm" variant="secondary" onClick={()=>navigate(`/apk/${linkedApk.sha256}`)}>Open APK</Button>}
              {linkedRing && <Button size="sm" variant="secondary" onClick={()=>navigate(`/rings/${linkedRing.id}`)}>Open ring</Button>}
            </div>
          </Card>

          <Card>
            <CardHeader title="Notes" subtitle="Internal investigation notes." />
            <div className="space-y-3 mb-4">
              {notes.length === 0 && <div className="text-sm text-[var(--muted)]">No notes yet.</div>}
              {notes.map(n => (
                <div key={n.id} className="p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]">
                  <div className="flex justify-between text-xs text-[var(--muted)] mb-1"><span className="font-medium text-[var(--text)]">{n.author}</span><span>{formatDate(n.createdAt)}</span></div>
                  <div className="text-sm">{n.body}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2"><Textarea rows={3} value={note} onChange={e=>setNote(e.target.value)} placeholder="Add a note… (@mentions supported in full deployment)" /><Button variant="primary" onClick={addNote} className="self-end"><Send size={14}/></Button></div>
          </Card>

          <Card>
            <CardHeader title="Decision" subtitle="Closing requires an outcome and rationale. Confirmed/false positive feeds label feedback." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block text-sm"><span className="font-medium">Outcome</span><Select className="mt-1 w-full" value={decision} onChange={e=>setDecision(e.target.value)}><option value="">Select outcome…</option><option value="confirmed_mule">Confirmed mule</option><option value="false_positive">False positive</option><option value="escalate">Escalate</option><option value="monitor">Monitor</option></Select></label>
              <label className="block text-sm"><span className="font-medium">SLA</span><div className="mt-2 text-sm text-[var(--muted)] flex items-center gap-2"><Clock size={14}/> Due {formatDate(c.slaDue)}</div></label>
              <label className="block text-sm md:col-span-2"><span className="font-medium">Rationale (required to close)</span><Textarea className="mt-1" rows={3} value={rationale} onChange={e=>setRationale(e.target.value)} placeholder="Document why this decision was made..." /></label>
            </div>
            {status !== 'closed' && (!decision || !rationale.trim()) && <div className="mt-3 text-xs text-amber-700 flex items-center gap-1.5"><AlertTriangle size={13}/> Outcome and rationale are required before closing.</div>}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Case details" />
            <div className="space-y-3 text-sm">
              {[['Status',status],['Priority',c.priority],['Assignee',c.assignee],['Entity type',c.entityType],['Created',formatDate(c.createdAt)],['Updated',formatDate(c.updatedAt)]].map(([k,v])=>(<div key={String(k)} className="flex justify-between gap-4"><span className="text-[var(--muted)]">{k}</span><span className="font-medium capitalize text-right">{String(v)}</span></div>))}
            </div>
          </Card>
          <Card>
            <CardHeader title="AI assistant" subtitle="Drafts grounded in case evidence. AI output is labeled." right={<Button size="sm" variant="secondary" onClick={()=>setAi(`AI-generated draft (review required):\n\nCase ${c.id} concerns ${c.entityType} ${c.entityId}. Evidence indicates elevated risk driven by configured model/linkage outputs. Recommended next step: ${linkedAccount ? riskFromScore(linkedAccount.score, config).action : 'review linked evidence and confirm disposition'}. Analyst review is required before any external action.`)}><Sparkles size={13}/></Button>} />
            {ai ? <Textarea rows={10} value={ai} onChange={e=>setAi(e.target.value)} className="font-mono text-xs" /> : <div className="text-sm text-[var(--muted)]">Generate a case narrative draft from the evidence panel.</div>}
          </Card>
          <Card>
            <CardHeader title="Timeline" />
            <div className="space-y-3">
              {events.map(e => (
                <div key={e.id} className="flex gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--teal)] mt-2 shrink-0" />
                  <div><div className="text-[var(--text)]">{e.action}</div><div className="text-xs text-[var(--muted)]">{e.actor} · {formatDate(e.at)}</div></div>
                </div>
              ))}
              {events.length === 0 && <div className="text-sm text-[var(--muted)]">No timeline events yet.</div>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
