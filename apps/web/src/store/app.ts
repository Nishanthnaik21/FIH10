import { create } from 'zustand';
import type { User, AppConfig, Job, AuditLog } from '@/types';
import { defaultAppConfig } from '@/lib/utils';
import { mockUsers, seedAudit } from '@/data/mock';

interface AppState {
  user: User | null;
  theme: 'light' | 'dark';
  config: AppConfig;
  serviceConnected: boolean;
  serviceUrl: string;
  jobs: Job[];
  audit: AuditLog[];
  notifications: { id: string; text: string; at: string; read: boolean; kind: 'info'|'warn'|'success'|'error' }[];
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; mfa?: boolean }>;
  logout: () => void;
  setTheme: (t: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setConfig: (c: Partial<AppConfig>) => void;
  setServiceUrl: (u: string) => void;
  setServiceConnected: (v: boolean) => void;
  addAudit: (entry: Omit<AuditLog, 'id' | 'at' | 'actor' | 'actorRole' | 'ip'>) => void;
  addJob: (job: Job) => void;
  updateJob: (id: string, patch: Partial<Job>) => void;
  pushNotification: (n: { text: string; kind: 'info'|'warn'|'success'|'error' }) => void;
  markAllRead: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  theme: (localStorage.getItem('mg_theme') as 'light' | 'dark') || 'light',
  config: defaultAppConfig,
  serviceConnected: false,
  // When serviceUrl is set, health check determines connected state
  serviceUrl: (() => {
    const envUrl = (import.meta.env.VITE_PYTHON_SERVICE_URL || '').trim();
    const fallback = envUrl || 'http://127.0.0.1:8000';
    const u = localStorage.getItem('mg_service_url') || fallback;
    if (u.includes('supabase.co') || u.startsWith('sb_')) { localStorage.setItem('mg_service_url', fallback); return fallback; }
    return u;
  })(),
  jobs: [],
  audit: seedAudit,
  notifications: [
    { id: 'n1', text: 'Model mule-v2.4.1 promoted to active', at: new Date(Date.now()-3600_000).toISOString(), read: false, kind: 'success' },
    { id: 'n2', text: 'Batch score job completed (1,240 accounts)', at: new Date(Date.now()-7200_000).toISOString(), read: false, kind: 'info' },
    { id: 'n3', text: 'Linkage run detected 3 new organized rings', at: new Date(Date.now()-10800_000).toISOString(), read: false, kind: 'warn' },
  ],
  login: async (email: string, password: string) => {
    await new Promise(r => setTimeout(r, 450));
    const found = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found || password.length < 4) return { ok: false, error: 'Invalid email or password.' };
    set({ user: found });
    localStorage.setItem('mg_user', found.id);
    return { ok: true };
  },
  logout: () => { set({ user: null }); localStorage.removeItem('mg_user'); },
  setTheme: (t) => { localStorage.setItem('mg_theme', t); document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light'); set({ theme: t }); },
  toggleTheme: () => { const next = get().theme === 'light' ? 'dark' : 'light'; get().setTheme(next); },
  setConfig: (c) => set({ config: { ...get().config, ...c } }),
  setServiceUrl: (u) => { localStorage.setItem('mg_service_url', u); set({ serviceUrl: u }); },
  setServiceConnected: (v) => set({ serviceConnected: v }),
  addAudit: (entry) => {
    const u = get().user;
    const row: AuditLog = { id: 'aud-' + Math.random().toString(36).slice(2,9), at: new Date().toISOString(), actor: u?.name || 'system', actorRole: u?.role || 'admin', ip: '10.0.0.12', ...entry };
    set({ audit: [row, ...get().audit] });
  },
  addJob: (job) => set({ jobs: [job, ...get().jobs] }),
  updateJob: (id, patch) => set({ jobs: get().jobs.map(j => j.id === id ? { ...j, ...patch } : j) }),
  pushNotification: (n) => set({ notifications: [{ id: 'n' + Math.random().toString(36).slice(2,8), at: new Date().toISOString(), read: false, ...n }, ...get().notifications] }),
  markAllRead: () => set({ notifications: get().notifications.map(n => ({ ...n, read: true })) }),
}));

export function hydrateSession() {
  const id = localStorage.getItem('mg_user');
  if (id) {
    const u = mockUsers.find(x => x.id === id);
    if (u) useAppStore.setState({ user: u });
  }
  const t = (localStorage.getItem('mg_theme') as 'light' | 'dark') || 'light';
  document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
}
