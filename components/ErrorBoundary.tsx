'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: 'var(--color-bg, #f8f6fb)',
          fontFamily: 'var(--font-body, Inter, sans-serif)',
          color: 'var(--color-text-primary, #120924)',
          padding: '24px',
        }}>
          <div style={{
            textAlign: 'center',
            maxWidth: '480px',
            background: 'var(--color-surface, #fff)',
            borderRadius: '16px',
            padding: '40px 32px',
            boxShadow: '0 12px 35px rgba(22, 15, 36, 0.08)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎵</div>
            <h2 style={{
              fontFamily: 'var(--font-heading, Georgia, serif)',
              fontSize: '1.5rem',
              marginBottom: '12px',
            }}>
              Something went wrong
            </h2>
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--color-text-secondary, #584c71)',
              lineHeight: '1.6',
              marginBottom: '24px',
            }}>
              We encountered an unexpected error. Please try refreshing the page, or contact your Guru for assistance.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              style={{
                background: 'linear-gradient(135deg, #ff7b00, #cc5200)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 28px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
            >
              🔄 Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
