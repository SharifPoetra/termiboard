import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Terminal, ShieldAlert, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ERROR_BOUNDARY] Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink font-sans flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-xl p-6 max-w-md w-full shadow-card space-y-4 animate-ui-enter">
            <div className="flex items-center gap-2.5 border-b border-line pb-3">
              <ShieldAlert className="text-danger shrink-0" size={18} />
              <h2 className="text-sm font-semibold text-ink">Something went wrong</h2>
            </div>

            <div className="bg-surface-muted p-3 border border-line rounded-lg text-sm text-ink-muted leading-relaxed space-y-1.5">
              <p>An unexpected error occurred in the application.</p>
              <p className="text-danger font-mono text-xs break-all">{this.state.error?.message || 'Unknown error'}</p>
              <p className="text-ink-subtle text-xs">The error has been logged. Try refreshing the page.</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
              >
                <RefreshCw size={14} /> Refresh
              </button>
              <button
                onClick={this.handleReset}
                className="flex-1 bg-surface hover:bg-surface-muted text-ink-muted hover:text-ink border border-line py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
              >
                <Terminal size={14} /> Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
