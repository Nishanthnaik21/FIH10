import { useNavigate, useParams, Link } from 'react-router-dom';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Badge } from '@/components/ui/Button';
import { mockRings, mockMappings } from '@/data/mock';
import { ArrowRight, Plus, Network } from 'lucide-react';

export function RingsPage() {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <PageHeader title="Rings" subtitle="Organized rings detected by the linkage rules. All ring/linkage outputs are synthetic and rule-driven." right={<Badge tone="red">Synthetic linkage</Badge>} />
      <Card pad={false}>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]">
              <th className="py-3 px-4">Ring</th><th className="py-3 px-4">Accounts</th><th className="py-3 px-4">Devices</th><th className="py-3 px-4">Campaign</th><th className="py-3 px-4">Aggregate risk</th><th className="py-3 px-4">Linked APKs</th><th className="py-3 px-4">Status</th><th className="py-3 px-4"></th>
            </tr></thead>
            <tbody>{mockRings.map(r => (
              <tr key={r.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] cursor-pointer" onClick={()=>navigate(`/rings/${r.id}`)}>
                <td className="py-3 px-4 font-medium flex items-center gap-2">{r.id} <Badge tone="red">synthetic</Badge></td>
                <td className="py-3 px-4 tabular-nums">{r.accounts}</td>
                <td className="py-3 px-4 tabular-nums">{r.devices}</td>
                <td className="py-3 px-4 font-mono text-xs">{r.campaignId}</td>
                <td className="py-3 px-4"><span className="font-semibold tabular-nums" style={{color: r.aggregateRisk>=75?'#D7263D':r.aggregateRisk>=50?'#E8702A':'#E5B800'}}>{r.aggregateRisk}</span></td>
                <td className="py-3 px-4 tabular-nums">{r.linkedApks}</td>
                <td className="py-3 px-4"><Badge tone={r.status==='new'?'amber':r.status==='under_review'?'teal':'green'}>{r.status.replace('_',' ')}</Badge></td>
                <td className="py-3 px-4"><Button size="sm" variant="ghost">Open <ArrowRight size={13}/></Button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function RingDetailPage() {
  const { ringId } = useParams();
  const navigate = useNavigate();
  const r = mockRings.find(x => x.id === ringId) || mockRings[0];
  const members = mockMappings.filter(m => m.ringId === r.id);
  return (
    <div className="space-y-6">
      <PageHeader title={r.id} subtitle={`Campaign ${r.campaignId} · aggregate risk ${r.aggregateRisk}`} breadcrumb={<><Link to="/rings" className="hover:underline">Rings</Link><span>/</span><span>{r.id}</span></>}
        right={<><Button variant="secondary" onClick={()=>navigate(`/linkage/graph?campaign=${r.campaignId}`)}><Network size={14}/> Open graph</Button><Button variant="primary" onClick={()=>navigate(`/cases?createFrom=ring&entity=${r.id}`)}><Plus size={14}/> Create Case</Button></>} />
      <div className="flex gap-2"><Badge tone="red">Synthetic linkage</Badge><Badge tone={r.status==='new'?'amber':'teal'}>{r.status.replace('_',' ')}</Badge></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[['Accounts',r.accounts],['Devices',r.devices],['Linked APKs',r.linkedApks],['Aggregate risk',r.aggregateRisk]].map(([k,v])=>(<Card key={String(k)} className="p-4"><div className="text-xs text-[var(--muted)] uppercase">{k}</div><div className="text-2xl font-semibold mt-1" style={{fontFamily:'Space Grotesk'}}>{v}</div></Card>))}
      </div>
      <Card>
        <CardHeader title="Why flagged" subtitle="Rule-triggered explanation (from linkage config)" />
        <p className="text-sm text-[var(--text)]">{r.reason}</p>
        <div className="mt-4 flex flex-wrap gap-2">{r.sharedIocs.map(i => <span key={i} className="px-2.5 py-1 rounded-md bg-[var(--surface-2)] border border-[var(--border)] font-mono text-xs">{i}</span>)}</div>
      </Card>
      <Card>
        <CardHeader title="Member accounts" />
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Account</th><th className="py-2 pr-4">Device</th><th className="py-2 pr-4">Mule score</th><th className="py-2 pr-4">APK risk</th><th className="py-2">Combined</th></tr></thead>
            <tbody>{members.map(m => (
              <tr key={m.accountId} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] cursor-pointer" onClick={()=>navigate(`/accounts/${m.accountId}`)}>
                <td className="py-2.5 pr-4 font-mono text-xs text-[var(--teal)]">{m.accountId}</td>
                <td className="py-2.5 pr-4 font-mono text-xs">{m.deviceId} <span className="text-[10px] text-amber-700">(synthetic)</span></td>
                <td className="py-2.5 pr-4 tabular-nums">{m.muleScore}</td>
                <td className="py-2.5 pr-4 tabular-nums">{m.apkRisk}</td>
                <td className="py-2.5 tabular-nums font-semibold">{m.combinedRisk}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
