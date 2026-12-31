import {render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {ErrorBoundary} from './ErrorBoundary';

function Boom(): never {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children that do not throw', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('shows an actionable fallback inside the main landmark and reports the error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onError = vi.fn<(error: Error, info: unknown) => void>();

    render(
      <ErrorBoundary onError={onError}>
        <main id="main">
          <Boom />
        </main>
      </ErrorBoundary>,
    );

    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while rendering this page.',
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Something went wrong while rendering this page.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'michael.avoyan@gmail.com'})).toHaveAttribute(
      'href',
      'mailto:michael.avoyan@gmail.com',
    );
    expect(screen.getByRole('button', {name: 'Reload page'})).toBeInTheDocument();
    expect(onError).toHaveBeenCalledOnce();
    expect(onError.mock.calls[0]?.[0]).toBeInstanceOf(Error);
  });

  it('falls back to console.error when no telemetry hook is supplied', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(
      '[error-boundary]',
      expect.any(Error),
      expect.anything(),
    );
  });
});
