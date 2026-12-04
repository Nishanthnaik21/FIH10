import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { mockJobs } from '@/data/mock';
import { formatDate, cn } from '@/lib/utils';
import { useAppStore } from '@/store/app';
import { Activity, Server, Database, BrainCircuit, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const latency = [
  { t: '08:00', p50: 120, p95: 340 }, { t: '09:00', p50: 132, p95: 380 }, { t: '10:00', p50: 110, p95: 290 },
  { t: '11:00', p50: 150, p95: 420 }, { t: '12:00', p50: 125, p95: 310 }, { t: '13:00', p50: 118, p95: 300 }, { t: '14:00', p50: 140, p95: 360 },
];
const drift = [{bucket:'0-10',train:12,current:11},{bucket:'10-20',train:18,current:17},{bucket:'20-30',train:20,current:19},{bucket:'30-40',train:16,current:15},{bucket:'40-50',train:12,current:13},{bucket:'50-60',train:9,current:10},{bucket:'60-70',train:6,current:7},{bucket:'70-80',train:4,current:5},{bucket:'80-90',train:2,current:2},{bucket:'90-100',train:1,current:1}];

export function MonitoringPage() {
  const serviceConnected = useAppStore(s => s.serviceConnected);
  return (
    <div className="space-y-6">
      <PageHeader title="Monitoring" subtitle="Service health, job queue, score drift, and operational alerts." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-4 flex items-start gap-3"><div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', serviceConnected?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700')}><Server size={20}/></div><div><div className="text-xs text-[var(--muted)] uppercase">Python service</div><div className="font-semibold mt-1">{serviceConnected ? 'Healthy' : 'Not connected'}</div><div className="text-xs text-[var(--muted)] mt-1">/health · /metrics</div></div></Card>
        <Card className="p-4 flex items-start gap-3"><div className="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-50 text-emerald-700"><Database size={20}/></div><div><div className="text-xs text-[var(--muted)] uppercase">Supabase</div><div className="font-semibold mt-1">Healthy</div><div className="text-xs text-[var(--muted)] mt-1">Auth · Postgres · Storage</div></div></Card>
        <Card className="p-4 flex items-start gap-3"><div className="w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-50 text-emerald-700"><BrainCircuit size={20}/></div><div><div className="text-xs text-[var(--muted)] uppercase">OpenAI (GPT-4o)</div><div className="font-semibold mt-1">Configured</div><div className="text-xs text-[var(--muted)] mt-1">Text features only</div></div></Card>
        <Card className="p-4 flex items-start gap-3"><div className="w-10 h-10 rounded-lg flex items-center justify-center bg-teal-50 text-teal-700"><Activity size={20}/></div><div><div className="text-xs text-[var(--muted)] uppercase">Job queue</div><div className="font-semibold mt-1">{mockJobs.filter(j=>j.status==='running').length} running</div><div className="text-xs text-[var(--muted)] mt-1">{mockJobs.length} recent jobs</div></div></Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="API latency" subtitle="p50 / p95 (ms) for scoring and analysis endpoints" />
          <div className="h-72"><ResponsiveContainer width="100%" height="100%"><LineChart data={latency}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="t" tick={{fontSize:11}} /><YAxis tick={{fontSize:11}} /><Tooltip /><Line type="monotone" dataKey="p50" stroke="#0E7C86" strokeWidth={2} name="p50" /><Line type="monotone" dataKey="p95" stroke="#F5A524" strokeWidth={2} name="p95" /></LineChart></ResponsiveContainer></div>
        </Card>
        <Card>
          <CardHeader title="Score drift" subtitle="Current score distribution vs training baseline" />
          <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={drift}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} /><XAxis dataKey="bucket" tick={{fontSize:10}} /><YAxis tick={{fontSize:11}} /><Tooltip /><Bar dataKey="train" fill="#94A3B8" radius={[4,4,0,0]} name="Training" /><Bar dataKey="current" fill="#0E7C86" radius={[4,4,0,0]} name="Current" /></BarChart></ResponsiveContainer></div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Job queue" subtitle="Recent jobs across profiling, features, training, scoring, APK, and linkage." />
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Job</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Triggered by</th><th className="py-2 pr-4">Started</th><th className="py-2 pr-4">Ended</th><th className="py-2">Message</th></tr></thead>
            <tbody>{mockJobs.map(j => (
              <tr key={j.id} className="border-b border-[var(--border)] last:border-0">
                <td className="py-3 pr-4 font-mono text-xs">{j.id}</td>
                <td className="py-3 pr-4 capitalize">{j.type.replace('_',' ')}</td>
                <td className="py-3 pr-4"><span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', j.status==='completed'?'text-emerald-700':j.status==='failed'?'text-red-700':'text-amber-700')}>{j.status==='completed'?<CheckCircle2 size={14}/>:j.status==='running'?<Activity size={14}/>:<Clock size={14}/>}{j.status}</span></td>
                <td className="py-3 pr-4 text-[var(--muted)]">{j.triggeredBy}</td>
                <td className="py-3 pr-4 text-xs text-[var(--muted)]">{formatDate(j.startedAt)}</td>
                <td className="py-3 pr-4 text-xs text-[var(--muted)]">{formatDate(j.endedAt)}</td>
                <td className="py-3 text-[var(--muted)]">{j.message}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Alerts" />
        <div className="space-y-2">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2"><CheckCircle2 size={16}/> No active service outage alerts.</div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2"><AlertTriangle size={16}/> Score drift within tolerance (max bucket delta 1.0%). Monitor after next full-dataset scoring run.</div>
        </div>
      </Card>
    </div>
  );
}
