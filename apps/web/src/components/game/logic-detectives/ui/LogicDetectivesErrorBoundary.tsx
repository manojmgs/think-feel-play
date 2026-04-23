/**
 * LogicDetectivesErrorBoundary — React class error boundary for Logic Detectives.
 *
 * Catches render/lifecycle errors and shows a friendly fallback instead of a blank screen.
 * Per MODULE_BIBLE §5: NEVER say "Wrong" / "Error" — use consequence language.
 */
import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onQuit?: () => void;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class LogicDetectivesErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // Structured log — never console.log in production
    console.error('[LogicDetectives] Component error', {
      error: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-indigo-50 px-4 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-slate-700 mb-2">
            Something unexpected happened in the investigation
          </h2>
          <p className="text-sm text-slate-500 mb-6 max-w-xs">
            The detective hit a snag. Let&apos;s head back and try again.
          </p>
          {process.env.NODE_ENV === 'development' && (
            <pre className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-left text-xs text-red-700 max-w-sm overflow-auto">
              {this.state.errorMessage}
            </pre>
          )}
          <button
            onClick={this.props.onQuit}
            className="rounded-2xl bg-indigo-600 px-8 py-3 text-white font-bold shadow-lg"
          >
            ← Go Back
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

