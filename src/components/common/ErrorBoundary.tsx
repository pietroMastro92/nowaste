import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6">
          <div className="max-w-xl mx-auto border rounded-lg p-6 bg-card text-card-foreground">
            <h1 className="text-xl font-semibold mb-2">Something went wrong</h1>
            <p className="text-sm mb-4">We're sorry, but something unexpected happened. Please try refreshing the page.</p>
            {this.state.error && (
              <details className="text-xs opacity-80" open>
                <summary>Error details</summary>
                <pre className="whitespace-pre-wrap">{this.state.error.toString()}</pre>
                {/* @ts-ignore */}
                {this.state.error?.stack && (
                  <pre className="whitespace-pre-wrap mt-2">{String(this.state.error.stack)}</pre>
                )}
              </details>
            )}
            <div className="flex gap-2 mt-4">
              <button 
                className="px-3 py-2 rounded bg-primary text-primary-foreground" 
                onClick={this.handleReset}
              >
                Try Again
              </button>
              <button 
                className="px-3 py-2 rounded border" 
                onClick={() => window.location.reload()}
              >
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;


