import React from 'react';

type Props = { children: React.ReactNode };

export default class ErrorBoundary extends React.Component<Props, { hasError: boolean; error?: Error }> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    console.error('Uncaught error in ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8 bg-brand-alabaster dark:bg-brand-black">
          <div className="max-w-xl text-center">
            <h2 className="text-2xl font-bold mb-4 text-brand-prussian dark:text-brand-white">Something went wrong</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              {this.state.error?.message || 'An unexpected error occurred while rendering this view.'}
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-brand-orange text-brand-black font-bold rounded-lg hover:bg-brand-orange/90 transition-all"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
