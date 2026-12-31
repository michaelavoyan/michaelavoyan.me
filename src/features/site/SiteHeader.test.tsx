import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {NAV_ITEMS} from '../../shared/site';
import {SiteHeader} from './SiteHeader';

describe('SiteHeader', () => {
  it('shows the wordmark, section nav and a Contact anchor (no mailto CTA)', () => {
    render(<SiteHeader />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Michael Avoyan, back to top'})).toHaveAttribute(
      'href',
      '#top',
    );
    expect(screen.getByRole('link', {name: 'Contact'})).toHaveAttribute('href', '#contact');
    const mailtoLinks = screen
      .getAllByRole('link')
      .filter((link) => (link.getAttribute('href') ?? '').startsWith('mailto:'));
    expect(mailtoLinks).toHaveLength(0);
  });

  it('links every nav item to its section anchor', () => {
    render(<SiteHeader />);

    const nav = screen.getByRole('navigation', {name: 'Sections'});
    for (const item of NAV_ITEMS) {
      expect(within(nav).getByRole('link', {name: item.label})).toHaveAttribute('href', item.href);
    }
  });
});
