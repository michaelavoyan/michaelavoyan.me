import {fireEvent, render, screen, within} from '@testing-library/react';
import {afterEach, describe, expect, it} from 'vitest';
import {NAV_ITEMS} from '../../shared/site';
import {applyTheme} from './theme';
import {SiteHeader} from './SiteHeader';

afterEach(() => {
  applyTheme('system');
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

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

  it('cycles the theme from system through light and dark in the header', () => {
    render(<SiteHeader />);

    fireEvent.click(screen.getByRole('button', {name: /Theme: System/}));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(screen.getByRole('button', {name: /Theme: Light/})).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /Theme: Light/}));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(screen.getByRole('button', {name: /Theme: Dark/})).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {name: /Theme: Dark/}));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem('theme')).toBeNull();
    expect(screen.getByRole('button', {name: /Theme: System/})).toBeInTheDocument();
  });
});
