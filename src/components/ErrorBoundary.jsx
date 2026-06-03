import React from 'react';
import { AlertOctagon, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service here
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-[var(--bg-card)] border border-red-500/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
            
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6">
              <AlertOctagon className="w-8 h-8 text-red-500" />
            </div>

            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Something went wrong</h1>
            <p className="text-[var(--text-secondary)] mb-8">
              We apologize, but an unexpected error has occurred in the application. Our team has been notified.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 flex-1"
              >
                <RefreshCw className="w-5 h-5" /> Reload Page
              </button>
              <button 
                onClick={() => window.location.href = '/'}
                className="px-6 py-3 bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-slate-500 text-[var(--text-primary)] font-bold rounded-xl transition flex items-center justify-center gap-2 flex-1"
              >
                <Home className="w-5 h-5" /> Back to Home
              </button>
            </div>

            {/* Error Details Collapsible */}
            <div className="mt-4 p-4 bg-black/50 rounded-xl overflow-x-auto border border-red-500/50">
              <p className="text-red-400 font-mono text-lg font-bold mb-2 break-words whitespace-pre-wrap">
                {this.state.error && this.state.error.toString()}
              </p>
              <pre className="text-red-200 font-mono text-sm leading-relaxed whitespace-pre-wrap">
                {this.state.errorInfo && this.state.errorInfo.componentStack}
              </pre>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
