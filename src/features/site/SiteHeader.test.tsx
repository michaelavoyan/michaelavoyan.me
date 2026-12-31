import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {NAV_ITEMS} from '../../shared/site';
import {SiteHeader} from './SiteHeader';

describe('SiteHeader', () => {
  it('shows the wordmark, section nav and email action', () => {
    render(<SiteHeader />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Michael Avoyan, back to top'})).toHaveAttribute(
      'href',
      '#top',
    );
    expect(screen.getByRole('link', {name: 'Email me'})).toHaveAttribute(
      'href',
      'mailto:michael.avoyan@gmail.com',
    );
  });

  it('links every nav item to its section anchor', () => {
    render(<SiteHeader />);

    const nav = screen.getByRole('navigation', {name: 'Sections'});
    for (const item of NAV_ITEMS) {
      expect(within(nav).getByRole('link', {name: item.label})).toHaveAttribute('href', item.href);
    }
  });
});
