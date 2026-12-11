import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary component to catch JavaScript errors in child components.
 * Prevents entire page from crashing when a single component fails.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="m-5 flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-white/15 bg-dark px-5 py-10 text-center">
          <div aria-hidden="true" className="mb-4 text-[32px]">⚠️</div>
          <h3 className="mb-2 font-display text-lg font-medium tracking-[-0.02em] text-lime">Something went wrong</h3>
          <p className="mb-5 text-sm text-on-dark-muted">This section failed to load. Please try refreshing the page.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded-lg border-none bg-lime px-6 py-2.5 font-text text-sm font-medium text-dark"
          >
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
