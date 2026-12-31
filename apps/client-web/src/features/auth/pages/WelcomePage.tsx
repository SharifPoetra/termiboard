import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { Button } from '../../../components/ui/Button';
import { ShieldCheck, LogOut, LayoutDashboard, User } from 'lucide-react';

export const WelcomePage = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans flex flex-col items-center justify-center p-4 selection:bg-brand-100 selection:text-brand-900">
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 md:p-8 shadow-pop">
        <div className="flex items-center gap-3 border-b border-line pb-4 mb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50">
            <ShieldCheck className="text-brand-600" size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight text-ink">Welcome back</h1>
            <p className="truncate text-xs text-ink-subtle">
              ID: <span className="font-mono">{user?.id}</span>
            </p>
          </div>
        </div>

        <div className="mb-6 space-y-2 rounded-lg bg-surface-muted p-4 text-sm">
          <p className="text-ink-muted">
            <span className="text-ink-subtle">Account:</span> {user?.username}
          </p>
          <p className="text-ink-muted">
            <span className="text-ink-subtle">Email:</span> {user?.email}
          </p>
          <p className="flex items-center gap-1.5 text-ink-muted">
            <span className="text-ink-subtle">Status:</span>
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Connected
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            <LayoutDashboard size={16} /> Go to dashboard
          </Button>
          <Button variant="ghost" onClick={() => navigate('/profile')}>
            <User size={16} /> Account settings
          </Button>
          <Button variant="danger" onClick={logout}>
            <LogOut size={16} /> Log out
          </Button>
        </div>
      </div>
    </div>
  );
};
