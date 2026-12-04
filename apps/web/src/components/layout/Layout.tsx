import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import {
  LayoutDashboard, Radar, Users, Shield, Network, GitBranch, Briefcase,
  Database, Workflow, BrainCircuit, SlidersHorizontal, Activity, FileText,
  Settings, LogOut, Bell, Search, Moon, Sun, Menu, X, ChevronDown, ChevronRight,
  FlaskConical, ScrollText, UserCog, Eye, AlertTriangle, CheckCircle2, Info, XCircle,
} from 'lucide-react';
import { cn, roleLabels } from '@/lib/utils';
import { useAppStore } from '@/store/app';

type NavItem = { label: string; to: string; icon: any; roles?: string[]; children?: NavItem[] };

const nav: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Mule Detection', to: '/scoring', icon: Radar, children: [
    { label: 'Scoring Workbench', to: '/scoring', icon: Radar },
    { label: 'Accounts', to: '/accounts', icon: Users },
  ]},
  { label: 'APK Intel', to: '/apk', icon: Shield, children: [
    { label: 'APK Library', to: '/apk', icon: Shield },
    { label: 'IOC Explorer', to: '/iocs', icon: Eye },
  ]},
  { label: 'Linkage', to: '/linkage', icon: Network, children: [
    { label: 'Linkage Console', to: '/linkage', icon: Network },
    { label: 'Graph', to: '/linkage/graph', icon: GitBranch },
    { label: 'Rings', to: '/rings', icon: AlertTriangle },
  ]},
  { label: 'Cases', to: '/cases', icon: Briefcase },
  { label: 'ML Operations', to: '/datasets', icon: FlaskConical, roles: ['admin','ml_engineer'], children: [
    { label: 'Datasets', to: '/datasets', icon: Database },
    { label: 'Features', to: '/features', icon: Workflow },
    { label: 'Models', to: '/models', icon: BrainCircuit },
  ]},
  { label: 'Config Center', to: '/configs', icon: SlidersHorizontal },
  { label: 'Monitoring', to: '/monitoring', icon: Activity },
  { label: 'Reports', to: '/reports', icon: FileText },
  { label: 'Admin', to: '/admin/users', icon: UserCog, roles: ['admin'], children: [
    { label: 'Users', to: '/admin/users', icon: UserCog },
    { label: 'Audit Log', to: '/admin/audit', icon: ScrollText },
  ]},
];

function allowed(item: NavItem, role?: string) {
  if (!item.roles) return true;
  return !!role && item.roles.includes(role);
}

export function Layout() {
  const user = useAppStore(s => s.user);
  const theme = useAppStore(s => s.theme);
  const toggleTheme = useAppStore(s => s.toggleTheme);
  const logout = useAppStore(s => s.logout);
  const serviceConnected = useAppStore(s => s.serviceConnected);
  const notifications = useAppStore(s => s.notifications);
  const markAllRead = useAppStore(s => s.markAllRead);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ 'Mule Detection': true, 'APK Intel': true, 'Linkage': true, 'ML Operations': true, 'Admin': true });
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');

  const visibleNav = useMemo(() => nav.filter(n => allowed(n, user?.role)), [user?.role]);
  const unread = notifications.filter(n => !n.read).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    if (/^ACC-/i.test(q)) navigate(`/accounts/${q.toUpperCase()}`);
    else if (/^CASE-/i.test(q)) navigate(`/cases/${q.toUpperCase()}`);
    else if (/^RING-/i.test(q)) navigate(`/rings/${q.toUpperCase()}`);
    else if (/^[a-f0-9]{16,}$/i.test(q)) navigate(`/apk/${q.toLowerCase()}`);
    else if (q.includes('@') || q.includes('http') || q.includes('.')) navigate(`/iocs?value=${encodeURIComponent(q)}`);
    else navigate(`/accounts?query=${encodeURIComponent(q)}`);
    setSearch('');
  };

  const NavContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center gap-3 border-b border-white/10 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[var(--teal)] flex items-center justify-center text-white font-bold" style={{fontFamily:'Space Grotesk'}}>M</div>
        <div>
          <div className="text-white font-semibold leading-tight tracking-tight" style={{fontFamily:'Space Grotesk'}}>MuleGuard AI</div>
          <div className="text-[10px] text-[#8FA6BF] tracking-wide uppercase">Fraud Intelligence</div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
        {visibleNav.map(item => {
          const Icon = item.icon;
          const hasChildren = !!item.children?.length;
          const active = hasChildren ? location.pathname.startsWith(item.to) || item.children!.some(c => location.pathname.startsWith(c.to)) : location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to + '/'));
          if (!hasChildren) {
            return (
              <NavLink key={item.label} to={item.to} onClick={() => setMobileOpen(false)}
                className={({ isActive }) => cn('flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors', (isActive || active) ? 'bg-white/10 text-white' : 'text-[#B7C7D9] hover:bg-white/5 hover:text-white')}>
                <Icon size={18} /><span>{item.label}</span>
              </NavLink>
            );
          }
          const open = openGroups[item.label];
          const children = item.children!.filter(c => allowed(c, user?.role));
          return (
            <div key={item.label}>
              <button onClick={() => setOpenGroups(g => ({ ...g, [item.label]: !g[item.label] }))}
                className={cn('w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors', active ? 'text-white' : 'text-[#B7C7D9] hover:bg-white/5 hover:text-white')}>
                <Icon size={18} /><span className="flex-1 text-left">{item.label}</span>
                {open ? <ChevronDown size={14} className="text-[#8FA6BF]" /> : <ChevronRight size={14} className="text-[#8FA6BF]" />}
              </button>
              {open && (
                <div className="mt-1 ml-4 pl-4 border-l border-white/10 space-y-1">
                  {children.map(c => {
                    const CIcon = c.icon;
                    return (
                      <NavLink key={c.to} to={c.to} onClick={() => setMobileOpen(false)}
                        className={({ isActive }) => cn('flex items-center gap-2.5 px-3 py-1.5 rounded-md text-[13px] transition-colors', isActive ? 'bg-white/10 text-white' : 'text-[#9FB0C4] hover:bg-white/5 hover:text-white')}>
                        <CIcon size={15} /><span>{c.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/10">
        <div className="px-3 py-2 rounded-lg bg-white/5">
          <div className="text-xs text-[#8FA6BF]">Signed in as</div>
          <div className="text-sm text-white font-medium truncate">{user?.name}</div>
          <div className="text-[11px] text-[#8FA6BF]">{user ? roleLabels[user.role] : ''}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex bg-[var(--bg)]">
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-[var(--sidebar)] flex-col border-r border-white/5">
        {NavContent}
      </aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-[280px] bg-[var(--sidebar)] h-full flex flex-col">{NavContent}</aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-[var(--surface)] border-b border-[var(--border)] flex items-center gap-3 px-4 lg:px-6 sticky top-0 z-30">
          <button className="lg:hidden p-2 -ml-2 text-[var(--muted)]" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <form onSubmit={handleSearch} className="flex-1 max-w-xl">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-2)]" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search account, APK hash, IOC, case, ring..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm outline-none focus:border-[var(--teal)] placeholder:text-[var(--muted-2)]" />
            </div>
          </form>
          <div className="flex items-center gap-1 ml-auto">
            <div className={cn('hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border mr-2', serviceConnected ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-amber-700 bg-amber-50 border-amber-200')}>
              <span className={cn('w-1.5 h-1.5 rounded-full', serviceConnected ? 'bg-emerald-500' : 'bg-amber-500')} />
              {serviceConnected ? 'Service connected' : 'Service not connected'}
            </div>
            <div className="relative">
              <button onClick={() => { setNotifOpen(o => !o); markAllRead(); }} className="relative h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--surface-2)] text-[var(--muted)]">
                <Bell size={18} />
                {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D7263D]" />}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-11 w-96 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-lg overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
                    <span className="font-semibold text-sm">Notifications</span>
                    <button onClick={() => setNotifOpen(false)} className="text-[var(--muted)] hover:text-[var(--text)]"><X size={16} /></button>
                  </div>
                  <div className="max-h-80 overflow-auto">
                    {notifications.length === 0 && <div className="p-6 text-sm text-[var(--muted)] text-center">No notifications</div>}
                    {notifications.map(n => {
                      const I = n.kind === 'error' ? XCircle : n.kind === 'warn' ? AlertTriangle : n.kind === 'success' ? CheckCircle2 : Info;
                      const c = n.kind === 'error' ? '#D7263D' : n.kind === 'warn' ? '#E8702A' : n.kind === 'success' ? '#2E9E6B' : '#0E7C86';
                      return (
                        <div key={n.id} className="px-4 py-3 border-b border-[var(--border)] last:border-b-0 flex gap-3">
                          <I size={16} style={{ color: c }} className="mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm text-[var(--text)]">{n.text}</p>
                            <p className="text-[11px] text-[var(--muted)] mt-1">{new Date(n.at).toLocaleString()}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <button onClick={toggleTheme} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--surface-2)] text-[var(--muted)]" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={() => navigate('/settings')} className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--surface-2)] text-[var(--muted)]" aria-label="Settings">
              <Settings size={18} />
            </button>
            <button onClick={() => { logout(); navigate('/login'); }} className="h-9 px-3 inline-flex items-center gap-2 rounded-lg hover:bg-[var(--surface-2)] text-[var(--muted)] text-sm ml-1">
              <LogOut size={16} /><span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>
        {!serviceConnected && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-800 px-6 py-2.5 text-sm flex items-center gap-2">
            <AlertTriangle size={16} className="shrink-0" />
            <span>Python analysis service is not connected. Scores and analysis actions are unavailable until an admin configures the service URL in <button className="underline font-medium" onClick={() => navigate('/settings')}>Settings</button>.</span>
          </div>
        )}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
