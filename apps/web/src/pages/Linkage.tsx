import { useState, useMemo } from 'react';
import { useNavigate, useParams, Link, useSearchParams } from 'react-router-dom';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Select, Badge } from '@/components/ui/Button';
import { mockLinkageRuns, mockMappings, mockApks, mockRings } from '@/data/mock';
import { formatDate, shortHash } from '@/lib/utils';
import { Play, ArrowRight, AlertTriangle, Download, GitBranch, Filter } from 'lucide-react';
import { ReactFlow, Background, Controls, MiniMap, type Node, type Edge, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export function LinkageConsolePage() {
  const navigate = useNavigate();
  const [runs, setRuns] = useState(mockLinkageRuns);
  const [running, setRunning] = useState(false);
  const run = () => {
    setRunning(true);
    setTimeout(()=>{ setRuns(r => [{ id:'lr-'+Math.floor(Math.random()*90+20), status:'completed', modelVersion:'mule-v2.4.1', configVersion:'linkage-v3', seed:42, accountsLinked:38, devices:14, campaigns:3, rings:3, createdAt:new Date().toISOString(), createdBy:'Asha Menon' }, ...r]); setRunning(false); }, 1200);
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Linkage Console" subtitle="Run configurable linkage to connect mule accounts, devices, and APK campaigns. All outputs are synthetic and rule-driven." right={<Badge tone="red">Synthetic linkage</Badge>} />
      <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2"><AlertTriangle size={16}/> Device/campaign IDs and linkages are generated from configurable rules and are labeled synthetic. They are not real-world attribution.</div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Active linkage config" subtitle="linkage-v3 (active)" />
          <div className="space-y-2 text-sm">
            {[['Mule score threshold','>= 50'],['Max accounts per device','5'],['Devices per campaign','8'],['APK-risk boost','+5 / +10 / +15 (by band)'],['Ring rule','shared campaign + shared device + >=2 high-risk accounts'],['Random seed','42']].map(([k,v])=>(<div key={k} className="flex justify-between gap-4 py-2 border-b border-[var(--border)] last:border-0"><span className="text-[var(--muted)]">{k}</span><span className="font-medium text-right">{v}</span></div>))}
          </div>
          <Link to="/configs/linkage" className="inline-block mt-4 text-sm text-[var(--teal)] hover:underline">Edit in Config Center →</Link>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Run linkage" subtitle="Select model version and APK set. The run stores the config snapshot used." />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block text-sm"><span className="font-medium">Model version</span><Select className="mt-1 w-full"><option>mule-v2.4.1 (active)</option><option>mule-v2.5.0-rc1</option></Select></label>
            <label className="block text-sm"><span className="font-medium">APK set</span><Select className="mt-1 w-full"><option>All analyzed APKs ({mockApks.length})</option><option>Critical/High only</option></Select></label>
            <label className="block text-sm"><span className="font-medium">Config version</span><Select className="mt-1 w-full"><option>linkage-v3 (active)</option><option>linkage-v2</option></Select></label>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button variant="primary" onClick={run} disabled={running}><Play size={14}/>{running?'Running…':'Run Linkage'}</Button>
            <span className="text-xs text-[var(--muted)]">Requires scored accounts and analyzed APKs.</span>
          </div>
        </Card>
      </div>
      <Card>
        <CardHeader title="Linkage runs" />
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Run</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Model</th><th className="py-2 pr-4">Accounts</th><th className="py-2 pr-4">Devices</th><th className="py-2 pr-4">Campaigns</th><th className="py-2 pr-4">Rings</th><th className="py-2 pr-4">Created</th><th className="py-2"></th></tr></thead>
            <tbody>{runs.map(r => (
              <tr key={r.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                <td className="py-3 pr-4 font-mono text-xs">{r.id}</td>
                <td className="py-3 pr-4"><Badge tone={r.status==='completed'?'green':r.status==='failed'?'red':'amber'}>{r.status}</Badge></td>
                <td className="py-3 pr-4 font-mono text-xs">{r.modelVersion}</td>
                <td className="py-3 pr-4 tabular-nums">{r.accountsLinked}</td>
                <td className="py-3 pr-4 tabular-nums">{r.devices}</td>
                <td className="py-3 pr-4 tabular-nums">{r.campaigns}</td>
                <td className="py-3 pr-4 tabular-nums font-medium">{r.rings}</td>
                <td className="py-3 pr-4 text-xs text-[var(--muted)]">{formatDate(r.createdAt)}</td>
                <td className="py-3"><Button size="sm" variant="ghost" onClick={()=>navigate(`/linkage/runs/${r.id}`)}>Open <ArrowRight size={13}/></Button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function LinkageRunPage() {
  const { runId } = useParams();
  const navigate = useNavigate();
  const run = mockLinkageRuns.find(r => r.id === runId) || mockLinkageRuns[0];
  return (
    <div className="space-y-6">
      <PageHeader title={`Linkage Run ${run.id}`} subtitle={`Model ${run.modelVersion} · config ${run.configVersion} · seed ${run.seed}`}
        breadcrumb={<><Link to="/linkage" className="hover:underline">Linkage</Link><span>/</span><span>{run.id}</span></>}
        right={<><Button variant="secondary" onClick={()=>navigate(`/linkage/graph?run=${run.id}`)}><GitBranch size={14}/> Open Graph</Button><Button variant="secondary"><Download size={14}/> Export</Button></>} />
      <div className="flex gap-2"><Badge tone="red">Synthetic linkage</Badge><Badge tone="green">{run.status}</Badge></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[['Accounts linked',run.accountsLinked],['Devices',run.devices],['Campaigns',run.campaigns],['Rings',run.rings]].map(([k,v])=>(<Card key={String(k)} className="p-4"><div className="text-xs text-[var(--muted)] uppercase">{k}</div><div className="text-2xl font-semibold mt-1" style={{fontFamily:'Space Grotesk'}}>{v}</div></Card>))}
      </div>
      <Card>
        <CardHeader title="Account ↔ device ↔ campaign mapping" subtitle="All mappings are synthetic and rule-driven." />
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)]"><th className="py-2 pr-4">Account</th><th className="py-2 pr-4">Device</th><th className="py-2 pr-4">Campaign</th><th className="py-2 pr-4">APK</th><th className="py-2 pr-4">Mule</th><th className="py-2 pr-4">APK risk</th><th className="py-2 pr-4">Combined</th><th className="py-2">Ring</th></tr></thead>
            <tbody>{mockMappings.map(m => (
              <tr key={m.accountId+m.deviceId} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                <td className="py-2.5 pr-4"><button className="font-mono text-xs text-[var(--teal)] hover:underline" onClick={()=>navigate(`/accounts/${m.accountId}`)}>{m.accountId}</button></td>
                <td className="py-2.5 pr-4 font-mono text-xs">{m.deviceId} <span className="text-[10px] text-amber-700">(synthetic)</span></td>
                <td className="py-2.5 pr-4 font-mono text-xs">{m.campaignId}</td>
                <td className="py-2.5 pr-4"><button className="font-mono text-xs text-[var(--teal)] hover:underline" onClick={()=>navigate(`/apk/${m.apkSha256}`)}>{shortHash(m.apkSha256,12)}</button></td>
                <td className="py-2.5 pr-4 tabular-nums">{m.muleScore}</td>
                <td className="py-2.5 pr-4 tabular-nums">{m.apkRisk}</td>
                <td className="py-2.5 pr-4 tabular-nums font-semibold">{m.combinedRisk}</td>
                <td className="py-2.5">{m.ringFlag ? <Badge tone="red">{m.ringId}</Badge> : <span className="text-[var(--muted)]">—</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function buildGraph(filterCampaign: string, filterRing: string): { nodes: Node[]; edges: Edge[] } {
  const mappings = mockMappings.filter(m => (filterCampaign === 'all' || m.campaignId === filterCampaign) && (filterRing === 'all' || m.ringId === filterRing || (!m.ringFlag && filterRing === 'none')));
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const seen = new Set<string>();
  const add = (id: string, label: string, type: string, color: string, x: number, y: number) => {
    if (seen.has(id)) return;
    seen.add(id);
    nodes.push({ id, position: { x, y }, data: { label, type }, style: { background: color, color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: type==='account'?18:8, padding: '8px 10px', fontSize: 11, width: type==='apk'?180: undefined } });
  };
  const campaigns = Array.from(new Set(mappings.map(m=>m.campaignId)));
  campaigns.forEach((c, ci) => {
    add(c, c, 'campaign', '#0E7C86', 320, 60 + ci*180);
    const campMappings = mappings.filter(m=>m.campaignId===c);
    const devices = Array.from(new Set(campMappings.map(m=>m.deviceId)));
    devices.forEach((d, di) => {
      add(d, `${d} (synthetic)`, 'device', '#F5A524', 560, 20 + ci*180 + di*70);
      edges.push({ id:`${c}-${d}`, source:c, target:d, markerEnd:{type:MarkerType.ArrowClosed}, style:{stroke:'#94A3B8'} });
      campMappings.filter(m=>m.deviceId===d).forEach((m, ai) => {
        add(m.accountId, m.accountId.replace('ACC-',''), 'account', m.ringFlag ? '#D7263D' : '#0B1F3A', 820, ci*180 + di*70 + ai*55 - 20);
        edges.push({ id:`${d}-${m.accountId}`, source:d, target:m.accountId, markerEnd:{type:MarkerType.ArrowClosed}, style:{stroke: m.ringFlag?'#D7263D':'#94A3B8'} });
      });
    });
    const apks = Array.from(new Set(campMappings.map(m=>m.apkSha256)));
    apks.forEach((apk, ai) => {
      const a = mockApks.find(x=>x.sha256===apk);
      add(apk, a ? a.packageName : shortHash(apk,12), 'apk', '#6366F1', 40, 40 + ci*180 + ai*80);
      edges.push({ id:`${apk}-${c}`, source:apk, target:c, markerEnd:{type:MarkerType.ArrowClosed}, style:{stroke:'#94A3B8'} });
    });
  });
  return { nodes, edges };
}

export function LinkageGraphPage() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const [campaign, setCampaign] = useState(sp.get('campaign') || 'all');
  const [ring, setRing] = useState('all');
  const [selected, setSelected] = useState<Node | null>(null);
  const graph = useMemo(() => buildGraph(campaign, ring), [campaign, ring]);

  return (
    <div className="space-y-4">
      <PageHeader title="Linkage Graph" subtitle="Explore APK → Campaign → Device → Account relationships. Synthetic linkage labels apply to all derived nodes."
        breadcrumb={<><Link to="/linkage" className="hover:underline">Linkage</Link><span>/</span><span>Graph</span></>}
        right={<Badge tone="red">Synthetic linkage</Badge>} />
      <Card className="p-3">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 text-sm text-[var(--muted)]"><Filter size={14}/> Filters</div>
          <Select value={campaign} onChange={e=>setCampaign(e.target.value)}><option value="all">All campaigns</option>{Array.from(new Set(mockMappings.map(m=>m.campaignId))).map(c=><option key={c} value={c}>{c}</option>)}</Select>
          <Select value={ring} onChange={e=>setRing(e.target.value)}><option value="all">All rings</option>{mockRings.map(r=><option key={r.id} value={r.id}>{r.id}</option>)}<option value="none">No ring</option></Select>
          <div className="ml-auto flex items-center gap-4 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#6366F1]" />APK</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#0E7C86]" />Campaign</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#F5A524]" />Device (synthetic)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A]" />Account</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#D7263D]" />Ring-flagged</span>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <Card pad={false} className="xl:col-span-3 overflow-hidden" >
          <div style={{ height: 560 }}>
            <ReactFlow nodes={graph.nodes} edges={graph.edges} onNodeClick={(_, n)=>setSelected(n)} fitView>
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </Card>
        <Card>
          <CardHeader title="Node details" subtitle={selected ? String(selected.data.type) : 'Select a node'} />
          {!selected && <div className="text-sm text-[var(--muted)]">Click a node to inspect it and jump to the related entity.</div>}
          {selected && (
            <div className="space-y-3 text-sm">
              <div><div className="text-xs text-[var(--muted)]">Type</div><div className="font-medium capitalize">{String(selected.data.type)}</div></div>
              <div><div className="text-xs text-[var(--muted)]">Label</div><div className="font-mono text-xs break-all">{String(selected.data.label)}</div></div>
              {selected.data.type === 'device' && <Badge tone="red">Synthetic</Badge>}
              {selected.data.type === 'account' && <Button size="sm" variant="primary" onClick={()=>navigate(`/accounts/ACC-${String(selected.data.label)}`)}>Open account</Button>}
              {selected.data.type === 'apk' && <Button size="sm" variant="primary" onClick={()=>{ const a = mockApks.find(x=>x.packageName===selected.data.label); if(a) navigate(`/apk/${a.sha256}`); }}>Open APK</Button>}
              {selected.data.type === 'campaign' && <Button size="sm" variant="secondary" onClick={()=>setCampaign(String(selected.data.label))}>Filter campaign</Button>}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
