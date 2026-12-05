import { useState } from 'react';
import { PageHeader, Card, CardHeader } from '@/components/ui/Card';
import { Button, Input } from '@/components/ui/Button';
import { useAppStore } from '@/store/app';
import { roleLabels } from '@/lib/utils';
import { Save, CheckCircle2, Server } from 'lucide-react';

export function SettingsPage() {
  const user = useAppStore(s => s.user);
  const config = useAppStore(s => s.config);
  const setConfig = useAppStore(s => s.setConfig);
  const serviceUrl = useAppStore(s => s.serviceUrl);
  const setServiceUrl = useAppStore(s => s.setServiceUrl);
  const setServiceConnected = useAppStore(s => s.setServiceConnected);
  const addAudit = useAppStore(s => s.addAudit);
  const [url, setUrl] = useState(serviceUrl);
  const [msg, setMsg] = useState('');
  const [testing, setTesting] = useState(false);

  const saveUrl = () => {
    const clean = url.trim();
    if (clean && !/^https?:\/\//i.test(clean) && !clean.startsWith('/')) {
      setMsg('Invalid URL. Use your Python service URL (e.g. http://127.0.0.1:8000). Do not use a Supabase key/URL.');
      return;
    }
    setServiceUrl(clean); addAudit({ action: 'SERVICE_URL_UPDATED', entity: 'settings', entityId: 'python_service', after: clean || '(empty)' }); setMsg('Service URL saved.');
  };
  const test = async () => {
    setTesting(true); setMsg('');
    try {
      const clean = url.trim();
      if (!clean) { setMsg('No URL configured. Set your local Python service URL (e.g. http://127.0.0.1:8000).'); setServiceConnected(false); return; }
      if (!/^https?:\/\//i.test(clean) && !clean.startsWith('/')) { setMsg('Invalid URL. Use a valid http(s) Python service URL.'); setServiceConnected(false); return; }
      const base = clean.replace(/\/$/,'');
      const r = await fetch(base + '/health').catch(() => null);
      const ok = !!(r && r.ok);
      setServiceConnected(ok);
      setMsg(ok ? `Connection successful (${base}).` : `Service not reachable at ${base}. Start the backend and enter its URL here.`);
    } finally { setTesting(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Profile, appearance, and admin controls." />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Profile" />
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-[var(--border)]"><span className="text-[var(--muted)]">Name</span><span className="font-medium">{user?.name}</span></div>
            <div className="flex justify-between py-2 border-b border-[var(--border)]"><span className="text-[var(--muted)]">Email</span><span className="font-medium">{user?.email}</span></div>
            <div className="flex justify-between py-2 border-b border-[var(--border)]"><span className="text-[var(--muted)]">Role</span><span className="font-medium">{user ? roleLabels[user.role] : ''}</span></div>
            <div className="flex justify-between py-2"><span className="text-[var(--muted)]">MFA</span><span className="font-medium">{user?.mfaEnabled ? 'Enabled' : 'Off (configure in Supabase Auth)'}</span></div>
          </div>
        </Card>

        <Card>
          <CardHeader title="AI & app controls" subtitle="Admin-controlled feature flags stored in app config." />
          <div className="space-y-4 text-sm">
            <label className="flex items-center justify-between gap-4"><div><div className="font-medium">AI assistant</div><div className="text-xs text-[var(--muted)]">Enable GPT-4o powered explanations and drafts.</div></div><input type="checkbox" checked={config.aiEnabled} onChange={e=>setConfig({aiEnabled:e.target.checked})} /></label>
            <label className="flex items-center justify-between gap-4"><div><div className="font-medium">Self-signup</div><div className="text-xs text-[var(--muted)]">Allow users to sign up without invite (off by default).</div></div><input type="checkbox" checked={config.selfSignupEnabled} onChange={e=>setConfig({selfSignupEnabled:e.target.checked})} /></label>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Python service integration" subtitle="The FastAPI engine handles scoring, feature generation, training, APK analysis, and linkage." />
          <div className="flex flex-col md:flex-row gap-3 items-end">
            <label className="block text-sm flex-1"><span className="font-medium">Service base URL</span><Input className="mt-1 font-mono" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://muleguard-engine.example.com" /></label>
            <Button variant="secondary" onClick={test} disabled={testing}><Server size={14}/>{testing?'Testing…':'Test connection'}</Button>
            <Button variant="primary" onClick={saveUrl}><Save size={14}/> Save</Button>
          </div>
          {msg && <div className="mt-3 text-sm text-[var(--muted)] flex items-center gap-2"><CheckCircle2 size={14} className="text-[var(--teal)]"/>{msg}</div>}
          <div className="mt-4 p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--muted)]">Set the Python FastAPI service URL (local example: <span className="font-mono">http://127.0.0.1:8000</span>). Do not paste Supabase/AI secret keys here. Configure keys only in <span className="font-mono">.env</span> files.</div>
        </Card>
      </div>
    </div>
  );
}
