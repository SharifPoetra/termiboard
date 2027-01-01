import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Tailwind max-width class for the panel, e.g. 'max-w-md'. Defaults to max-w-md. */
  size?: string;
  /** Set false to keep the content selectable/copyable. Defaults to true. */
  dismissOnBackdrop?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  icon,
  children,
  footer,
  size = 'max-w-md',
  dismissOnBackdrop = true,
}) => {
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
        onClick={dismissOnBackdrop ? onClose : undefined}
      />

      {/* PANEL */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full ${size} max-h-[85vh] flex flex-col rounded-xl border border-line bg-surface shadow-pop animate-ui-enter overflow-hidden`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5 text-ink">
            {icon}
            <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-md p-1 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* BODY */}
        <div className="p-5 overflow-y-auto custom-scrollbar">{children}</div>

        {/* FOOTER */}
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-line bg-surface-inset px-5 py-3.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};