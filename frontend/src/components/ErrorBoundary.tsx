import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#0D1B2A] flex items-center justify-center p-4">
                    <div className="bg-[#1B263B] p-8 rounded-xl shadow-2xl max-w-md w-full text-center border border-[#415A77]">
                        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-6" />
                        <h1 className="text-2xl font-bold text-white mb-4">Something went wrong</h1>
                        <p className="text-[#E0E1DD] mb-6">
                            The application encountered an unexpected error. We've logged this issue and are working to fix it.
                        </p>
                        <div className="bg-[#0D1B2A] p-4 rounded-lg mb-6 text-left overflow-auto max-h-32">
                            <code className="text-red-400 text-sm font-mono">
                                {this.state.error?.message}
                            </code>
                        </div>
                        <button
                            onClick={() => window.location.reload()}
                            className="flex items-center justify-center w-full py-3 bg-[#415A77] hover:bg-[#778DA9] text-white rounded-lg font-bold transition-all duration-200 transform hover:scale-105"
                        >
                            <RefreshCw className="w-5 h-5 mr-2" />
                            Reload Application
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
