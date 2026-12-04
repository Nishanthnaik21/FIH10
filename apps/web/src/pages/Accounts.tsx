import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { PageHeader, Card, CardHeader, EmptyState } from '@/components/ui/Card';
import { Button, Input, Select, Badge, Tabs } from '@/components/ui/Button';
import { RiskBadge, ScorePill } from '@/components/ui/RiskBadge';
import { mockAccounts, mockCases } from '@/data/mock';
import { formatDate, riskFromScore, maskId, cn } from '@/lib/utils';
import { useAppStore } from '@/store/app';
import { User, Sparkles, Plus, Eye, EyeOff, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export function AccountsPage() {
  const navigate = useNavigate();
  const config = useAppStore(s => s.config);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('all');
  const [ringOnly, setRingOnly] = useState(false);
  const filtered = mockAccounts.filter(a => {
    if (q && !a.accountId.toLowerCase().includes(q.toLowerCase())) return false;
    if (level !== 'all' && a.riskLevel !== level) return false;
    if (ringOnly && !a.ringFlag) return false;
    return true;
  });
  return (
    <div className="space-y-6">
      <PageHeader title="Accounts" subtitle="Scored accounts with risk, linkage context, and case status." right={<Button variant="secondary"><Download size={14}/> Export</Button>} />
      <Card pad={false}>
        <div className="p-4 border-b border-[var(--border)] flex flex-wrap gap-3 items-center">
          <Input placeholder="Search account ID..." value={q} onChange={e=>setQ(e.target.value)} className="max-w-xs" />
          <Select value={level} onChange={e=>setLevel(e.target.value)}>
            <option value="all">All risk levels</option>
            {config.riskLevels.map(l=><option key={l.name} value={l.name}>{l.name}</option>)}
          </Select>
          <label className="flex items-center gap-2 text-sm text-[var(--muted)]"><input type="checkbox" checked={ringOnly} onChange={e=>setRingOnly(e.target.checked)} /> Ring-flagged only</label>
          <span className="ml-auto text-xs text-[var(--muted)]">{filtered.length} accounts</span>
        </div>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]">
              <th className="py-3 px-4">Account</th><th className="py-3 px-4">Mule score</th><th className="py-3 px-4">Risk level</th><th className="py-3 px-4">Combined risk</th><th className="py-3 px-4">Campaign</th><th className="py-3 px-4">Ring</th><th className="py-3 px-4">Case</th><th className="py-3 px-4">Last scored</th>
            </tr></thead>
            <tbody>{filtered.map(a => (
              <tr key={a.accountId} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] cursor-pointer" onClick={()=>navigate(`/accounts/${a.accountId}`)}>
                <td className="py-3 px-4 font-mono text-xs">{a.displayId}</td>
                <td className="py-3 px-4"><ScorePill score={a.score} /></td>
                <td className="py-3 px-4"><RiskBadge level={a.riskLevel} /></td>
                <td className="py-3 px-4 tabular-nums">{a.combinedRisk ?? '—'}</td>
                <td className="py-3 px-4 text-[var(--muted)]">{a.campaignId || '—'}</td>
                <td className="py-3 px-4">{a.ringFlag ? <span className="text-xs font-medium text-red-600">Flagged</span> : <span className="text-[var(--muted)]">—</span>}</td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{a.caseStatus || '—'}</td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(a.scoredAt)}</td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="p-10"><EmptyState icon={<User size={22}/>} title="No accounts match" body="Adjust filters or run scoring to populate this list." /></div>}
        </div>
      </Card>
    </div>
  );
}

export function AccountDetailPage() {
  const { accountId } = useParams();
  const navigate = useNavigate();
  const config = useAppStore(s => s.config);
  const a = mockAccounts.find(x => x.accountId === accountId) || mockAccounts[0];
  const [tab, setTab] = useState('explanation');
  const [revealed, setRevealed] = useState(false);
  const [aiText, setAiText] = useState('');
  const level = riskFromScore(a.score, config);
  const caseForAccount = mockCases.filter(c => c.entityId === a.accountId);

  const behavior = [
    { window: '7d', credits: 18, debits: 17, volume: 420000 },
    { window: '30d', credits: 63, debits: 61, volume: 1480000 },
    { window: '90d', credits: 112, debits: 109, volume: 2640000 },
  ];
  const heat = Array.from({length: 7}, (_,day) => Array.from({length: 24}, (_,hr) => {
    const base = (hr >= 22 || hr <= 4) ? 6 : (hr >= 9 && hr <= 18 ? 2 : 1);
    return { day, hr, v: a.score > 70 ? base + (day%2) : Math.max(0, base - 2) };
  })).flat();
  const dayNames = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  const askAi = () => setAiText(`AI-generated summary (grounded in scored features): This account scores ${a.score}/100 (${a.riskLevel}). The dominant drivers are ${a.topReasons.filter(r=>r.direction==='up').slice(0,3).map(r=>r.feature.replace(/_/g,' ')).join(', ')}. The pattern is consistent with mule-like pass-through behavior: funds enter from many counterparties and exit quickly, with elevated night-time activity. Recommended action: ${level.action}. This explanation does not change the score and should be reviewed by an analyst.`);

  return (
    <div className="space-y-6">
      <PageHeader title={revealed ? a.accountId : maskId(a.accountId)} subtitle={`Model ${a.modelVersion} · scored ${formatDate(a.scoredAt)}`}
        breadcrumb={<><Link to="/accounts" className="hover:underline">Accounts</Link><span>/</span><span className="font-mono">{maskId(a.accountId)}</span></>}
        right={<>
          <Button variant="secondary" onClick={()=>setRevealed(r=>!r)}>{revealed?<EyeOff size={14}/>:<Eye size={14}/>}{revealed?'Mask':'Reveal'}</Button>
          <Button variant="secondary" onClick={askAi}><Sparkles size={14}/> Ask AI</Button>
          <Button variant="primary" onClick={()=>navigate(`/cases?createFrom=account&entity=${a.accountId}`)}><Plus size={14}/> Create Case</Button>
        </>} />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Mule score</div><div className="mt-2 flex items-center gap-3"><span className="text-3xl font-semibold" style={{fontFamily:'Space Grotesk', color:level.color}}>{a.score}</span><RiskBadge level={a.riskLevel} /></div></Card>
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Combined risk</div><div className="mt-2 text-3xl font-semibold" style={{fontFamily:'Space Grotesk'}}>{a.combinedRisk ?? '—'}</div><div className="text-xs text-[var(--muted)] mt-1">Mule + APK + boosts</div></Card>
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Ring status</div><div className="mt-2 text-lg font-semibold">{a.ringFlag ? <span className="text-red-600">Flagged</span> : <span className="text-[var(--muted)]">Not flagged</span>}</div><div className="text-xs text-[var(--muted)] mt-1">{a.campaignId || 'No campaign link'}</div></Card>
        <Card className="p-4"><div className="text-xs text-[var(--muted)] uppercase">Recommended action</div><div className="mt-2 text-sm font-semibold">{level.action}</div><div className="text-xs text-[var(--muted)] mt-1">From active app config</div></Card>
      </div>

      <Tabs tabs={[{id:'explanation',label:'Explanation'},{id:'behavior',label:'Behavior'},{id:'profile',label:'Profile'},{id:'linkage',label:'Linkage'},{id:'cases',label:'Cases',count:caseForAccount.length},{id:'history',label:'History'}]} value={tab} onChange={setTab} />

      {tab === 'explanation' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="SHAP explanation" subtitle="Top drivers for this score (red increases risk, teal decreases)" />
            <div className="space-y-3">
              {a.topReasons.map(r => (
                <div key={r.feature}>
                  <div className="flex justify-between text-xs mb-1"><span className="font-mono text-[var(--text)]">{r.feature}</span><span className="text-[var(--muted)]">value: <span className="font-mono">{String(r.value)}</span></span></div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-6 bg-[var(--surface-2)] rounded relative overflow-hidden">
                      <div className={cn('absolute top-0 bottom-0 rounded', r.direction==='up' ? 'bg-red-400/80 left-1/2' : 'bg-teal-400/80 right-1/2')}
                        style={{ width: `${Math.min(Math.abs(r.shap)*180,48)}%`, [r.direction==='up'?'left':'right']: '50%' }} />
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-400" />
                    </div>
                    <span className={cn('text-xs font-mono w-14 text-right', r.direction==='up'?'text-red-600':'text-teal-700')}>{r.direction==='up'?'+':''}{r.shap.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="AI explanation" subtitle="Plain-language summary grounded in model output" right={<Button size="sm" variant="secondary" onClick={askAi}><Sparkles size={13}/> Generate</Button>} />
            {aiText ? <div className="text-sm leading-relaxed text-[var(--text)] whitespace-pre-wrap">{aiText}</div> : <div className="text-sm text-[var(--muted)]">Generate a plain-language explanation for analysts. The model does not change scores.</div>}
            <div className="mt-4 p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--muted)]">AI-generated content is labeled and stored with prompt version and timestamp. Only masked/minimized data is sent.</div>
          </Card>
        </div>
      )}

      {tab === 'behavior' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Volume & velocity" subtitle="Credits/debits by window" />
            <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={behavior}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} /><XAxis dataKey="window" tick={{fontSize:12}} /><YAxis tick={{fontSize:12}} /><Tooltip /><Bar dataKey="credits" fill="#0E7C86" radius={[4,4,0,0]} name="Credits" /><Bar dataKey="debits" fill="#F5A524" radius={[4,4,0,0]} name="Debits" /></BarChart></ResponsiveContainer></div>
          </Card>
          <Card>
            <CardHeader title="Behavioral signals" subtitle="Pass-through / network / temporal" />
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Pass-through score (7d)', a.topReasons.find(r=>r.feature.includes('pass_through'))?.value ?? '0.61'],['Fan-in (30d)', a.topReasons.find(r=>r.feature.includes('fan_in'))?.value ?? '—'],['Fan-out (7d)', a.topReasons.find(r=>r.feature.includes('fan_out'))?.value ?? '—'],['Unique creditors (30d)', a.topReasons.find(r=>r.feature.includes('unique_creditors'))?.value ?? '—'],['Night txn share (30d)', a.topReasons.find(r=>r.feature.includes('night_txn'))?.value ?? '—'],['Dormancy days', a.topReasons.find(r=>r.feature.includes('dormancy'))?.value ?? '—']].map(([k,v])=>(
                <div key={String(k)} className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">{k}</div><div className="font-semibold mt-1 font-mono">{String(v)}</div></div>
              ))}
            </div>
          </Card>
          <Card className="xl:col-span-2">
            <CardHeader title="Hour × weekday activity" subtitle="Transaction intensity heatmap (darker = more activity)" />
            <div className="overflow-auto">
              <div className="min-w-[700px]">
                <div className="grid" style={{gridTemplateColumns:'60px repeat(24, 1fr)'}}>
                  <div />
                  {Array.from({length:24},(_,h)=><div key={h} className="text-[10px] text-[var(--muted)] text-center pb-1">{h}</div>)}
                  {dayNames.map((day, di) => (
                    <div key={day} className="contents">
                      <div className="text-xs text-[var(--muted)] pr-2 py-1">{day}</div>
                      {Array.from({length:24},(_,hr)=>{
                        const v = (heat.find(x=>x.day===di&&x.hr===hr)?.v || 0);
                        const alpha = Math.min(0.9, v/10);
                        return <div key={hr} className="h-6 m-[2px] rounded-sm" style={{backgroundColor:`rgba(14,124,134,${alpha})`}} title={`${day} ${hr}:00 value ${v}`} />;
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'profile' && (
        <Card className="max-w-3xl">
          <CardHeader title="Account & customer profile" subtitle="PII is masked by default." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {[['Account ID', revealed ? a.accountId : maskId(a.accountId)],['Customer name', revealed ? 'R. K. Sample' : 'R. •••••'],['Customer ID', revealed ? 'CUST-88291' : 'CUST-••291'],['Phone', revealed ? '+91 98XXXX1200' : '+91 98••••••00'],['Email', revealed ? 'sample@bank.example' : 's••••@••••.com'],['Account age', '812 days'],['KYC completeness', '0.90'],['Account type', 'Savings'],['Branch', 'Mumbai Main'],['Status', 'Active']].map(([k,v])=>(
              <div key={String(k)} className="flex justify-between gap-4 py-2 border-b border-[var(--border)]"><span className="text-[var(--muted)]">{k}</span><span className="font-medium font-mono text-xs">{String(v)}</span></div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'linkage' && (
        <Card>
          <CardHeader title="Linkage context" subtitle="Synthetic linkage — generated from configurable rules, not real-world attribution." right={a.ringFlag ? <Button size="sm" variant="secondary" onClick={()=>navigate(`/linkage/graph?focus=${a.accountId}`)}>Open graph</Button> : undefined} />
          {!a.campaignId ? <EmptyState icon={<Eye size={22}/>} title="No linkage" body="This account was not selected by the current linkage run." /> : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2"><Badge tone="red">Synthetic linkage</Badge><Badge tone="neutral">Campaign {a.campaignId}</Badge>{a.ringFlag && <Badge tone="red">Ring flagged</Badge>}</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">Mule score</div><div className="text-xl font-semibold mt-1">{a.score}</div></div>
                <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">Linked campaign</div><div className="text-xl font-semibold mt-1">{a.campaignId}</div></div>
                <div className="p-4 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"><div className="text-xs text-[var(--muted)]">Combined risk</div><div className="text-xl font-semibold mt-1">{a.combinedRisk}</div></div>
              </div>
            </div>
          )}
        </Card>
      )}

      {tab === 'cases' && (
        <Card>
          <CardHeader title="Related cases" right={<Button size="sm" variant="primary" onClick={()=>navigate(`/cases?createFrom=account&entity=${a.accountId}`)}><Plus size={14}/> Create case</Button>} />
          {caseForAccount.length === 0 ? <div className="text-sm text-[var(--muted)]">No cases linked to this account.</div> : (
            <div className="space-y-2">{caseForAccount.map(c => <div key={c.id} onClick={()=>navigate(`/cases/${c.id}`)} className="p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] cursor-pointer flex justify-between"><div><div className="font-medium text-sm">{c.title}</div><div className="text-xs text-[var(--muted)] mt-0.5">{c.id} · {c.status}</div></div><Badge tone={c.priority==='critical'?'red':c.priority==='high'?'amber':'neutral'}>{c.priority}</Badge></div>)}</div>
          )}
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          <CardHeader title="Score history" subtitle="Across model versions" />
          <table className="w-full text-sm"><thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Model</th><th className="py-2 pr-4">Score</th><th className="py-2 pr-4">Risk</th><th className="py-2">Scored at</th></tr></thead>
            <tbody>
              <tr className="border-b border-[var(--border)]"><td className="py-2 pr-4 font-mono text-xs">mule-v2.4.1</td><td className="py-2 pr-4">{a.score}</td><td className="py-2 pr-4">{a.riskLevel}</td><td className="py-2 text-[var(--muted)]">{formatDate(a.scoredAt)}</td></tr>
              <tr><td className="py-2 pr-4 font-mono text-xs">mule-v2.4.0</td><td className="py-2 pr-4">{Math.max(0,a.score-4)}</td><td className="py-2 pr-4">{riskFromScore(Math.max(0,a.score-4), config).name}</td><td className="py-2 text-[var(--muted)]">Nov 26, 2026</td></tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
