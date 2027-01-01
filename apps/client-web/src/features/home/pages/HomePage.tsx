import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Kanban, ArrowRight, Activity, Shield, Zap, Menu, X } from 'lucide-react';

const FEATURES = [
  {
    icon: Activity,
    title: 'Real-time sync',
    body: 'Instant updates across team devices. Any card moved or column updated syncs without page reloads.',
  },
  {
    icon: Shield,
    title: 'Secure workspace',
    body: 'Your data stays protected. Only invited members can access, view, or modify private project boards.',
  },
  {
    icon: Zap,
    title: 'Fast interface',
    body: 'Built without heavy assets. A snappy workspace designed to keep you productive every day.',
  },
] as const;

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Reset scroll position on mount
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-canvas font-sans text-ink selection:bg-brand-100 selection:text-brand-900">
      {/* Header */}
      <header className="relative z-50 flex items-center justify-between border-b border-line px-4 py-3.5 md:px-8">
        <div className="flex items-center gap-2.5">
          <Terminal className="text-brand-600" size={20} />
          <span className="text-sm font-semibold tracking-tight text-ink">TermiBoard</span>
        </div>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-3 sm:flex">
          <button
            onClick={() => navigate('/login')}
            className="cursor-pointer border-none bg-transparent text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 rounded-md px-2 py-1"
          >
            Sign in
          </button>
          <button
            onClick={() => navigate('/register')}
            className="cursor-pointer rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            Get started
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
          className="cursor-pointer rounded-md border border-line bg-surface p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink sm:hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
        >
          {isMenuOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </header>

      {/* Mobile menu drawer */}
      {isMenuOpen && (
        <div className="fixed inset-x-0 top-14 z-40 flex flex-col gap-2 border-b border-line bg-surface p-4 shadow-pop animate-ui-enter sm:hidden">
          <button
            onClick={() => {
              setIsMenuOpen(false);
              navigate('/login');
            }}
            className="w-full cursor-pointer rounded-lg border border-line bg-surface px-3 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            Sign in
          </button>
          <button
            onClick={() => {
              setIsMenuOpen(false);
              navigate('/register');
            }}
            className="w-full cursor-pointer rounded-lg bg-brand-600 px-3 py-2.5 text-left text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            Create account
          </button>
        </div>
      )}

      {/* Hero section */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center space-y-10 px-4 py-12 text-center md:px-6 md:py-20">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
          <Kanban size={26} />
        </div>

        <div className="max-w-2xl space-y-4">
          <span className="inline-block rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            Real-time collaboration
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-ink md:text-5xl">
            Minimalist real-time Kanban board
          </h1>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-ink-muted">
            Manage your projects with speed. Organize tasks into visual columns, collaborate with your team in real
            time, and track progress in a clean, distraction-free workspace.
          </p>
        </div>

        {/* CTA buttons */}
        <div className="flex w-full max-w-xs flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
          <button
            onClick={() => navigate('/register')}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 sm:w-auto focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            Get started free <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-surface px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-muted sm:w-auto focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            Open dashboard
          </button>
        </div>

        {/* Features grid */}
        <section className="grid w-full grid-cols-1 gap-4 border-t border-line pt-12 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group space-y-3 rounded-xl border border-line bg-surface p-5 text-left shadow-card transition-shadow hover:shadow-card-hover"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Icon size={18} />
              </div>
              <h3 className="text-sm font-semibold text-ink">{title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">{body}</p>
            </div>
          ))}
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 flex flex-col items-center justify-between gap-2 border-t border-line bg-surface px-4 py-4 text-xs text-ink-subtle sm:flex-row">
        <div>© {new Date().getFullYear()} TermiBoard</div>
        <div className="flex items-center gap-1.5">
          <Terminal size={12} /> <span>Version 1.0.0</span>
        </div>
      </footer>
    </div>
  );
};