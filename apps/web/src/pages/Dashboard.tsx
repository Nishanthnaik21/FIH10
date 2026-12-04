import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Users, AlertTriangle, Briefcase, Shield, Network, BrainCircuit, ArrowRight, Activity, CheckCircle2, Clock } from 'lucide-react';
import { PageHeader, Card, CardHeader, StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RiskBadge, ScorePill } from '@/components/ui/RiskBadge';
import { useAppStore } from '@/store/app';
import { mockAccounts, mockApks, mockRings, mockModels, mockJobs, mockCases } from '@/data/mock';
import { formatDate, riskFromScore, cn } from '@/lib/utils';

export function DashboardPage() {
  const navigate = useNavigate();
  const config = useAppStore(s => s.config);
  const activeModel = mockModels.find(m => m.status === 'active');
  const highCritical = mockAccounts.filter(a => a.score >= 50).length;
  const highCriticalPct = ((highCritical / mockAccounts.length) * 100).toFixed(1);
  const openCases = mockCases.filter(c => c.status !== 'closed').length;

  const riskDist = useMemo(() => {
    return config.riskLevels.map(l => ({
      name: l.name,
      value: mockAccounts.filter(a => riskFromScore(a.score, config).name === l.name).length,
      color: l.color,
    }));
  }, [config]);

  const histogram = [
    { bucket: '0-10', count: 1 }, { bucket: '10-20', count: 1 }, { bucket: '20-30', count: 0 },
    { bucket: '30-40', count: 1 }, { bucket: '40-50', count: 1 }, { bucket: '50-60', count: 2 },
    { bucket: '60-70', count: 1 }, { bucket: '70-80', count: 2 }, { bucket: '80-90', count: 1 }, { bucket: '90-100', count: 2 },
  ];

  const trend = [
    { day: 'Nov 28', high: 14 }, { day: 'Nov 29', high: 16 }, { day: 'Nov 30', high: 15 },
    { day: 'Dec 01', high: 18 }, { day: 'Dec 02', high: 21 }, { day: 'Dec 03', high: 19 }, { day: 'Dec 04', high: 24 },
  ];

  const topAccounts = [...mockAccounts].sort((a,b)=>b.score-a.score).slice(0, config.topN);
  const topApks = [...mockApks].sort((a,b)=>b.riskScore-a.riskScore).slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Operational overview of mule detection, APK intelligence, and active investigations."
        right={<div className="text-xs text-[var(--muted)] bg-[var(--surface)] border border-[var(--border)] px-3 py-2 rounded-lg">Active model: <span className="font-semibold text-[var(--text)]">{activeModel?.version || 'None'}</span></div>}
      />

      {!activeModel && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
          <AlertTriangle size={16} /> No active model is promoted. Scoring uses no production model until an ML engineer promotes one.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        <StatCard label="Accounts scored" value={mockAccounts.length.toLocaleString()} sub="Current model version" icon={<Users size={20} />} tone="var(--teal)" />
        <StatCard label="High + Critical" value={`${highCriticalPct}%`} sub={`${highCritical} accounts flagged`} icon={<AlertTriangle size={20} />} tone="#E8702A" />
        <StatCard label="Open cases" value={openCases} sub={`${mockCases.length} total`} icon={<Briefcase size={20} />} tone="var(--navy)" />
        <StatCard label="APKs analyzed" value={mockApks.length} sub="Static analysis complete" icon={<Shield size={20} />} tone="#0E7C86" />
        <StatCard label="Active rings" value={mockRings.length} sub="Across latest linkage run" icon={<Network size={20} />} tone="#D7263D" />
        <StatCard label="Active model" value={activeModel?.version.replace('mule-','') || '—'} sub={activeModel ? `AUC ${activeModel.aucRoc.toFixed(3)}` : 'No model promoted'} icon={<BrainCircuit size={20} />} tone="#6366F1" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Risk-level distribution" subtitle="Scored accounts by configured risk band" />
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDist} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={3}>
                  {riskDist.map((e) => <Cell key={e.name} fill={e.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {riskDist.map(d => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:d.color}} />{d.name}</span>
                <span className="font-medium tabular-nums">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Score histogram" subtitle="Mule score distribution (0–100)" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogram} margin={{left:-20,right:10,top:10,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="bucket" tick={{fontSize:11, fill:'var(--muted)'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize:11, fill:'var(--muted)'}} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{fill:'var(--surface-2)'}} />
                <Bar dataKey="count" fill="#0E7C86" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="High-risk trend" subtitle="High + Critical accounts (last 7 days)" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{left:-20,right:10,top:10,bottom:0}}>
                <defs>
                  <linearGradient id="gHigh" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E8702A" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#E8702A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{fontSize:11, fill:'var(--muted)'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize:11, fill:'var(--muted)'}} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="high" stroke="#E8702A" fill="url(#gHigh)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <CardHeader title="Top-risk accounts" subtitle={`Top ${config.topN} by mule score`} right={<Button size="sm" variant="ghost" onClick={() => navigate('/accounts')}>View all <ArrowRight size={14} /></Button>} />
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="py-2 pr-4 font-medium">Account</th>
                  <th className="py-2 pr-4 font-medium">Score</th>
                  <th className="py-2 pr-4 font-medium">Risk level</th>
                  <th className="py-2 pr-4 font-medium">Campaign</th>
                  <th className="py-2 pr-4 font-medium">Ring</th>
                  <th className="py-2 font-medium">Scored</th>
                </tr>
              </thead>
              <tbody>
                {topAccounts.map(a => (
                  <tr key={a.accountId} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] cursor-pointer" onClick={() => navigate(`/accounts/${a.accountId}`)}>
                    <td className="py-3 pr-4 font-mono text-xs">{a.displayId}</td>
                    <td className="py-3 pr-4"><ScorePill score={a.score} /></td>
                    <td className="py-3 pr-4"><RiskBadge level={a.riskLevel} /></td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{a.campaignId || '—'}</td>
                    <td className="py-3 pr-4">{a.ringFlag ? <span className="inline-flex items-center gap-1 text-xs text-red-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-red-500" />Ring</span> : <span className="text-[var(--muted)]">—</span>}</td>
                    <td className="py-3 text-[var(--muted)] text-xs">{formatDate(a.scoredAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Latest high-risk APKs" subtitle="Recently analyzed" right={<Button size="sm" variant="ghost" onClick={() => navigate('/apk')}>View all</Button>} />
            <div className="space-y-3">
              {topApks.map(apk => (
                <div key={apk.sha256} className="flex items-start justify-between gap-3 p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] cursor-pointer" onClick={() => navigate(`/apk/${apk.sha256}`)}>
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{apk.packageName}</div>
                    <div className="text-xs text-[var(--muted)] font-mono mt-0.5">{apk.sha256.slice(0,16)}…</div>
                  </div>
                  <RiskBadge score={apk.riskScore} level={apk.riskLevel} size="sm" />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent rings" subtitle="Latest linkage output" right={<Button size="sm" variant="ghost" onClick={() => navigate('/rings')}>View all</Button>} />
            <div className="space-y-3">
              {mockRings.map(r => (
                <div key={r.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)] cursor-pointer" onClick={() => navigate(`/rings/${r.id}`)}>
                  <div>
                    <div className="font-medium text-sm flex items-center gap-2">{r.id} <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 font-semibold">SYNTHETIC</span></div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">{r.accounts} accounts · {r.campaignId}</div>
                  </div>
                  <ScorePill score={r.aggregateRisk} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Recent jobs" subtitle="Pipeline, scoring, analysis, and linkage activity" right={<Button size="sm" variant="ghost" onClick={() => navigate('/monitoring')}>Monitoring <ArrowRight size={14} /></Button>} />
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]">
              <th className="py-2 pr-4 font-medium">Job</th><th className="py-2 pr-4 font-medium">Type</th><th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 pr-4 font-medium">Triggered by</th><th className="py-2 pr-4 font-medium">Started</th><th className="py-2 font-medium">Message</th>
            </tr></thead>
            <tbody>
              {mockJobs.map(j => (
                <tr key={j.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-3 pr-4 font-mono text-xs">{j.id}</td>
                  <td className="py-3 pr-4 capitalize">{j.type.replace('_',' ')}</td>
                  <td className="py-3 pr-4">
                    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium',
                      j.status === 'completed' ? 'text-emerald-700' : j.status === 'failed' ? 'text-red-700' : j.status === 'running' ? 'text-blue-700' : 'text-slate-600')}>
                      {j.status === 'completed' ? <CheckCircle2 size={14}/> : j.status === 'running' ? <Activity size={14}/> : <Clock size={14}/>}
                      {j.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-[var(--muted)]">{j.triggeredBy}</td>
                  <td className="py-3 pr-4 text-[var(--muted)] text-xs">{formatDate(j.startedAt)}</td>
                  <td className="py-3 text-[var(--muted)]">{j.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
