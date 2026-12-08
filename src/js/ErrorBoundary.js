import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
        this.handleGoBack = this.handleGoBack.bind(this);
        this.handleReload = this.handleReload.bind(this);
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ error, errorInfo });
        console.error("Uncaught error:", error, errorInfo);
    }

    componentDidUpdate(prevProps) {
        if (this.state.hasError && this.props.resetKey !== prevProps.resetKey) {
            this.setState({ hasError: false, error: null, errorInfo: null });
        }
    }

    handleGoBack() {
        this.setState({ hasError: false, error: null, errorInfo: null });
        if (typeof this.props.onReset === 'function') {
            this.props.onReset();
            return;
        }
        if (typeof window !== 'undefined') {
            if (window.history && window.history.length > 1) {
                window.history.back();
            } else {
                window.location.hash = '#/AdminHome';
            }
        }
    }

    handleReload() {
        this.setState({ hasError: false, error: null, errorInfo: null });
        if (typeof window !== 'undefined') {
            window.location.reload();
        }
    }

    render() {
        if (this.state.hasError) {
            const title = this.props.title || 'Unable to display this view';
            const message =
                this.props.message ||
                'An unexpected rendering error occurred. You can safely go back without losing your session.';

            return (
                <div
                    style={{
                        padding: '24px 16px',
                        backgroundColor: '#F8FAFC',
                        minHeight: this.props.inline ? '260px' : '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxSizing: 'border-box',
                        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                    }}
                >
                    <div
                        style={{
                            maxWidth: '460px',
                            width: '100%',
                            backgroundColor: '#FFFFFF',
                            borderRadius: '14px',
                            border: '1px solid #FECACA',
                            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                            padding: '22px',
                            color: '#1E293B'
                        }}
                    >
                        <div
                            style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                backgroundColor: '#FEE2E2',
                                color: '#B91C1C',
                                fontSize: '11px',
                                fontWeight: 700,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase',
                                marginBottom: '10px'
                            }}
                        >
                            Display Error Recovered
                        </div>
                        <h2 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                            {title}
                        </h2>
                        <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', lineHeight: 1.5, color: '#475569' }}>
                            {message}
                        </p>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={this.handleGoBack}
                                style={{
                                    flex: 1,
                                    minWidth: '120px',
                                    padding: '10px 16px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: '#30368a',
                                    color: '#FFFFFF',
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                Go Back
                            </button>
                            <button
                                type="button"
                                onClick={this.handleReload}
                                style={{
                                    flex: 1,
                                    minWidth: '120px',
                                    padding: '10px 16px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    backgroundColor: '#FFFFFF',
                                    color: '#334155',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Reload App
                            </button>
                        </div>
                        {this.state.error && (
                            <details style={{ marginTop: '14px', fontSize: '11.5px', color: '#64748B', whiteSpace: 'pre-wrap' }}>
                                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Technical details</summary>
                                <div style={{ marginTop: '6px', padding: '8px', backgroundColor: '#F8FAFC', borderRadius: '6px', overflowX: 'auto' }}>
                                    {String(this.state.error)}
                                </div>
                            </details>
                        )}
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
