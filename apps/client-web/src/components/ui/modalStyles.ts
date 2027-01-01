/** Shared Tailwind class strings so modal parts stay consistent across files. */
export const modalButton = {
  primary:
    'rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25',
  ghost:
    'rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25',
  danger:
    'rounded-lg bg-danger px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-danger/25',
};

export const modalField = {
  label: 'block text-sm font-medium text-ink-muted',
  input:
    'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none transition-shadow placeholder:text-ink-faint focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50',
  error: 'rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger',
};
