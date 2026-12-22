import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Uncaught application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          <p style={{ fontSize: '1.5rem', fontStyle: 'italic', margin: '0 0 8px 0' }}>
            Hey, I&apos;m Vaibhav 👋
          </p>
          <h1 style={{ fontSize: '3rem', fontWeight: 700, margin: '0 0 24px 0' }}>
            AI Engineer
          </h1>
          <p style={{ fontSize: '1rem', margin: '0 0 16px 0' }}>
            Something went wrong.{' '}
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: '9999px',
                padding: '8px 18px',
                fontSize: '0.95rem',
                fontWeight: 500,
                cursor: 'pointer',
                marginLeft: '6px',
              }}
            >
              Reload
            </button>
          </p>
          <a
            href="mailto:vaibhavarya338@gmail.com"
            style={{ color: '#2563eb', textDecoration: 'underline', fontSize: '0.95rem' }}
          >
            vaibhavarya338@gmail.com
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}
