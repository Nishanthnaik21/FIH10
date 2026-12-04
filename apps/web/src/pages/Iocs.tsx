import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader, Card } from '@/components/ui/Card';
import { Button, Input, Select, Badge } from '@/components/ui/Button';
import { mockApks } from '@/data/mock';
import { formatDate } from '@/lib/utils';
import { Download, Search } from 'lucide-react';

type IocRow = { value: string; type: string; apk: string; packageName: string; firstSeen: string; lastSeen: string };

export function IocExplorerPage() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const [q, setQ] = useState(sp.get('value') || '');
  const [type, setType] = useState('all');

  const rows: IocRow[] = useMemo(() => {
    const out: IocRow[] = [];
    mockApks.forEach(a => a.iocs.forEach(i => out.push({ value: i.value, type: i.type, apk: a.sha256, packageName: a.packageName, firstSeen: a.analyzedAt, lastSeen: a.analyzedAt })));
    return out;
  }, []);

  const filtered = rows.filter(r => {
    if (q && !r.value.toLowerCase().includes(q.toLowerCase())) return false;
    if (type !== 'all' && r.type !== type) return false;
    return true;
  });

  const types = Array.from(new Set(rows.map(r => r.type)));

  return (
    <div className="space-y-6">
      <PageHeader title="IOC Explorer" subtitle="Search and pivot across indicators extracted from analyzed APKs." right={<Button variant="secondary"><Download size={14}/> Export</Button>} />
      <Card pad={false}>
        <div className="p-4 border-b border-[var(--border)] flex gap-3 flex-wrap items-center">
          <div className="relative flex-1 min-w-[240px] max-w-md"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-2)]" /><Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search IOC value..." className="pl-9" /></div>
          <Select value={type} onChange={e=>setType(e.target.value)}><option value="all">All types</option>{types.map(t=><option key={t} value={t}>{t}</option>)}</Select>
          <span className="ml-auto text-xs text-[var(--muted)]">{filtered.length} indicators</span>
        </div>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]">
              <th className="py-3 px-4">IOC value</th><th className="py-3 px-4">Type</th><th className="py-3 px-4">Source APK</th><th className="py-3 px-4">First seen</th><th className="py-3 px-4">Last seen</th><th className="py-3 px-4">Action</th>
            </tr></thead>
            <tbody>{filtered.map((r, i) => (
              <tr key={i} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                <td className="py-3 px-4 font-mono text-xs break-all max-w-[420px]">{r.value}</td>
                <td className="py-3 px-4"><Badge tone="neutral">{r.type}</Badge></td>
                <td className="py-3 px-4"><button className="text-[var(--teal)] hover:underline text-left" onClick={()=>navigate(`/apk/${r.apk}`)}><div className="font-medium">{r.packageName}</div><div className="text-[11px] text-[var(--muted)] font-mono">{r.apk.slice(0,16)}…</div></button></td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(r.firstSeen)}</td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{formatDate(r.lastSeen)}</td>
                <td className="py-3 px-4"><button className="text-xs text-[var(--teal)] hover:underline" onClick={()=>navigate(`/apk/${r.apk}`)}>Open APK</button></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length === 0 && <div className="p-10 text-center text-sm text-[var(--muted)]">No IOCs match the current filters.</div>}
        </div>
      </Card>
    </div>
  );
}
