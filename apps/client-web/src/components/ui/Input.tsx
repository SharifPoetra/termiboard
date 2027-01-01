import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, className = '', ...props }, ref) => {
  return (
    <div className="mb-4 flex w-full flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-ink-muted">{label}</label>}
      <input
        ref={ref}
        className={`w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink outline-none transition-shadow placeholder:text-ink-faint focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/20'
            : 'border-line focus-visible:border-brand-500 focus-visible:ring-brand-500/20'
        } ${className}`}
        {...props}
      />
      {error && <span className="mt-0.5 text-xs text-danger">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';