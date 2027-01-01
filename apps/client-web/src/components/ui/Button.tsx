import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: 'primary' | 'danger' | 'ghost';
}

const VARIANTS = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700',
  danger: 'border border-danger-line bg-surface text-danger hover:bg-danger-soft',
  ghost: 'border border-line bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink',
} as const;

export const Button: React.FC<ButtonProps> = ({
  children,
  isLoading,
  variant = 'primary',
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle =
    'w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <button className={`${baseStyle} ${VARIANTS[variant]} ${className}`} disabled={disabled || isLoading} {...props}>
      {isLoading ? (
        <>
          <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Loading…
        </>
      ) : (
        children
      )}
    </button>
  );
};