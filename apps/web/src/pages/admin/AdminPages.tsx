import { useState } from 'react';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Input, Select, Badge } from '@/components/ui/Button';
import { useAppStore } from '@/store/app';
import { formatDate, roleLabels } from '@/lib/utils';
import { mockUsers } from '@/data/mock';
import { UserPlus } from 'lucide-react';

export function AdminUsersPage() {
  const addAudit = useAppStore(s => s.addAudit);
  const [users, setUsers] = useState(mockUsers);
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('fraud_analyst');
  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const u = { id: 'u' + Math.random().toString(36).slice(2,6), email, name: email.split('@')[0], role: role as any, mfaEnabled: false };
    setUsers([...users, u]); setEmail(''); setShowInvite(false);
    addAudit({ action: 'USER_INVITED', entity: 'user', entityId: email });
  };
  return (
    <div className="space-y-6">
      <PageHeader title="User management" subtitle="Invite users, assign roles, and deactivate access." right={<Button variant="primary" onClick={()=>setShowInvite(true)}><UserPlus size={14}/> Invite user</Button>} />
      {showInvite && <Card><CardHeader title="Invite user" />
        <form onSubmit={invite} className="flex flex-wrap gap-3 items-end">
          <label className="block text-sm flex-1 min-w-[220px]"><span className="font-medium">Email</span><Input className="mt-1" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
          <label className="block text-sm w-48"><span className="font-medium">Role</span><Select className="mt-1 w-full" value={role} onChange={e=>setRole(e.target.value)}>{Object.entries(roleLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</Select></label>
          <Button type="submit" variant="primary">Send invite</Button>
          <Button type="button" variant="ghost" onClick={()=>setShowInvite(false)}>Cancel</Button>
        </form>
      </Card>}
      <Card pad={false}>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]"><th className="py-3 px-4">Name</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Role</th><th className="py-3 px-4">MFA</th><th className="py-3 px-4">Status</th></tr></thead>
            <tbody>{users.map(u => (
              <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                <td className="py-3 px-4 font-medium flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-xs font-semibold">{u.name.split(' ').map(p=>p[0]).slice(0,2).join('')}</span>{u.name}</td>
                <td className="py-3 px-4 text-[var(--muted)]">{u.email}</td>
                <td className="py-3 px-4"><Badge tone={u.role==='admin'?'amber':u.role==='ml_engineer'?'teal':'neutral'}>{roleLabels[u.role]}</Badge></td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{u.mfaEnabled ? 'Enabled' : 'Off'}</td>
                <td className="py-3 px-4"><span className="text-xs text-emerald-700 font-medium">Active</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function AuditLogPage() {
  const audit = useAppStore(s => s.audit);
  const [q, setQ] = useState('');
  const filtered = audit.filter(a => (a.action + a.actor + a.entity + a.entityId).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="Audit log" subtitle="Immutable record of sensitive actions across configs, models, PII reveals, cases, and exports." />
      <Card pad={false}>
        <div className="p-4 border-b border-[var(--border)]"><Input placeholder="Filter by actor, action, entity..." value={q} onChange={e=>setQ(e.target.value)} className="max-w-sm" /></div>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-[var(--muted)] border-b border-[var(--border)] bg-[var(--surface-2)]"><th className="py-3 px-4">Time</th><th className="py-3 px-4">Actor</th><th className="py-3 px-4">Role</th><th className="py-3 px-4">Action</th><th className="py-3 px-4">Entity</th><th className="py-3 px-4">Entity ID</th><th className="py-3 px-4">IP</th></tr></thead>
            <tbody>{filtered.map(a => (
              <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                <td className="py-3 px-4 text-xs text-[var(--muted)] whitespace-nowrap">{formatDate(a.at)}</td>
                <td className="py-3 px-4">{a.actor}</td>
                <td className="py-3 px-4 text-xs text-[var(--muted)]">{roleLabels[a.actorRole]}</td>
                <td className="py-3 px-4"><span className="font-mono text-[11px] px-2 py-1 rounded bg-[var(--surface-2)] border border-[var(--border)]">{a.action}</span></td>
                <td className="py-3 px-4 text-[var(--muted)]">{a.entity}</td>
                <td className="py-3 px-4 font-mono text-xs">{a.entityId}</td>
                <td className="py-3 px-4 font-mono text-xs text-[var(--muted)]">{a.ip}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
