import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAppStore } from '@/store/app';
import { Shield, Lock, Mail, AlertCircle } from 'lucide-react';

export function LoginPage() {
  const login = useAppStore(s => s.login);
  const config = useAppStore(s => s.config);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/dashboard';
  const [email, setEmail] = useState('admin@muleguard.ai');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) { setError(res.error || 'Login failed'); return; }
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B1F3A] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #0E7C86 0, transparent 35%), radial-gradient(circle at 80% 70%, #F5A524 0, transparent 28%)' }} />
      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0E7C86] text-white mb-4 shadow-lg">
            <Shield size={28} />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight" style={{fontFamily:'Space Grotesk'}}>MuleGuard AI</h1>
          <p className="text-[#9FB3C8] mt-2 text-sm">Fraud intelligence & mule detection console</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-[#0F172A] mb-1" style={{fontFamily:'Space Grotesk'}}>Sign in</h2>
          <p className="text-sm text-slate-500 mb-6">Use your organization credentials to continue.</p>
          {error && <div className="mb-4 flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"><AlertCircle size={16} />{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <div className="relative mt-1">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86] focus:ring-2 focus:ring-[#0E7C86]/10" placeholder="you@bank.com" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Password</span>
              <div className="relative mt-1">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86] focus:ring-2 focus:ring-[#0E7C86]/10" placeholder="Enter password" />
              </div>
            </label>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600"><input type="checkbox" className="rounded" defaultChecked /> Remember me</label>
              <Link to="/forgot-password" className="text-[#0E7C86] font-medium hover:underline">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading} className="w-full h-10 rounded-lg bg-[#0B1F3A] text-white font-medium hover:bg-[#16345a] disabled:opacity-60 transition-colors">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          {config.selfSignupEnabled && <p className="mt-4 text-sm text-center text-slate-500">Need access? <a className="text-[#0E7C86] font-medium">Contact admin</a></p>}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-[11px] text-slate-500 mb-2 uppercase tracking-wide font-medium">Demo accounts</p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {['admin@muleguard.ai','ml@muleguard.ai','analyst@muleguard.ai','investigator@muleguard.ai'].map(e => (
                <button key={e} type="button" onClick={() => { setEmail(e); setPassword('demo1234'); }} className="text-left px-2 py-1.5 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 truncate">{e}</button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Password: any 4+ chars (demo mode). For real scoring, start backend and set Service URL in Settings.</p>
          </div>
        </div>
        <p className="text-center text-xs text-[#8FA6BF] mt-6">Protected environment. All actions are logged.</p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen bg-[#0B1F3A] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-2xl font-semibold text-[#0F172A]" style={{fontFamily:'Space Grotesk'}}>Reset password</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">We'll send a reset link to your email.</p>
        {sent ? (
          <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-4">If an account exists for that email, a reset link has been sent. <Link to="/login" className="underline font-medium ml-1">Back to sign in</Link></div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
            <label className="block"><span className="text-sm font-medium text-slate-700">Email</span>
              <input type="email" required className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86]" placeholder="you@bank.com" />
            </label>
            <button className="w-full h-10 rounded-lg bg-[#0B1F3A] text-white font-medium hover:bg-[#16345a]">Send reset link</button>
            <Link to="/login" className="block text-center text-sm text-[#0E7C86] hover:underline">Back to sign in</Link>
          </form>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [done, setDone] = useState(false);
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const mismatch = p2.length > 0 && p1 !== p2;
  return (
    <div className="min-h-screen bg-[#0B1F3A] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-2xl font-semibold text-[#0F172A]" style={{fontFamily:'Space Grotesk'}}>Set new password</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">Choose a strong password for your account.</p>
        {done ? (
          <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-4">Password updated. <Link to="/login" className="underline font-medium ml-1">Sign in</Link></div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (!mismatch && p1.length >= 8) setDone(true); }} className="space-y-4">
            <label className="block"><span className="text-sm font-medium text-slate-700">New password</span>
              <input type="password" value={p1} onChange={e=>setP1(e.target.value)} required minLength={8} className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86]" />
            </label>
            <label className="block"><span className="text-sm font-medium text-slate-700">Confirm password</span>
              <input type="password" value={p2} onChange={e=>setP2(e.target.value)} required className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86]" />
            </label>
            {mismatch && <p className="text-xs text-red-600">Passwords do not match.</p>}
            <div className="text-xs text-slate-500">Minimum 8 characters. Use a mix of letters, numbers, and symbols.</div>
            <button disabled={mismatch || p1.length < 8} className="w-full h-10 rounded-lg bg-[#0B1F3A] text-white font-medium hover:bg-[#16345a] disabled:opacity-60">Update password</button>
          </form>
        )}
      </div>
    </div>
  );
}

export function AcceptInvitePage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#0B1F3A] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-2xl font-semibold text-[#0F172A]" style={{fontFamily:'Space Grotesk'}}>Accept invite</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">Set up your MuleGuard AI account.</p>
        <form onSubmit={(e) => { e.preventDefault(); navigate('/login'); }} className="space-y-4">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm"><span className="text-slate-500">Invited as:</span> <span className="font-medium text-slate-800">Fraud Analyst</span></div>
          <label className="block"><span className="text-sm font-medium text-slate-700">Full name</span>
            <input required className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86]" />
          </label>
          <label className="block"><span className="text-sm font-medium text-slate-700">Password</span>
            <input type="password" required minLength={8} className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 text-sm outline-none focus:border-[#0E7C86]" />
          </label>
          <button className="w-full h-10 rounded-lg bg-[#0B1F3A] text-white font-medium hover:bg-[#16345a]">Create account</button>
        </form>
      </div>
    </div>
  );
}
