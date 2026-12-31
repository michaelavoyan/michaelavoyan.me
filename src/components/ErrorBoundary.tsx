import {Component, type ErrorInfo, type ReactNode} from 'react';
import {SITE} from '../shared/site';
import styles from './ErrorBoundary.module.css';

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Telemetry hook; defaults to console.error until a real reporter is wired up. */
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

function reportError(error: Error, info: ErrorInfo): void {
  console.error('[error-boundary]', error, info.componentStack);
}

/** Bounds render failures for the route with an actionable fallback instead of a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {error: null};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {error};
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    (this.props.onError ?? reportError)(error, info);
  }

  private readonly reload = (): void => {
    window.location.reload();
  };

  override render(): ReactNode {
    if (this.state.error !== null) {
      return (
        <main id="main" className={styles.fallback}>
          <div role="alert">
            <h1 className={styles.title}>Something went wrong while rendering this page.</h1>
            <p className={styles.body}>
              Reload the page, or email me directly at{' '}
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
            </p>
            <button className={styles.action} type="button" onClick={this.reload}>
              Reload page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
