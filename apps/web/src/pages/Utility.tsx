import { Link } from 'react-router-dom';
import { ShieldX, SearchX } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="mx-auto w-14 h-14 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--muted)] mb-4"><SearchX size={28} /></div>
        <h1 className="text-2xl font-semibold" style={{fontFamily:'Space Grotesk'}}>Page not found</h1>
        <p className="text-sm text-[var(--muted)] mt-2 mb-5">The page you requested does not exist.</p>
        <Link to="/dashboard" className="inline-flex items-center h-9 px-4 rounded-lg bg-[var(--navy)] text-white text-sm font-medium">Back to Dashboard</Link>
      </div>
    </div>
  );
}

export function ForbiddenPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="mx-auto w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-600 mb-4"><ShieldX size={28} /></div>
        <h1 className="text-2xl font-semibold" style={{fontFamily:'Space Grotesk'}}>Access denied</h1>
        <p className="text-sm text-[var(--muted)] mt-2 mb-5">Your role does not have permission to view this page.</p>
        <Link to="/dashboard" className="inline-flex items-center h-9 px-4 rounded-lg bg-[var(--navy)] text-white text-sm font-medium">Back to Dashboard</Link>
      </div>
    </div>
  );
}
