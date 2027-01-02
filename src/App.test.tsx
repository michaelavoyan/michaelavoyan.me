import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {App} from './App';
import {SITE} from './shared/site';

describe('App', () => {
  it('renders the skip link, header, main sections and footer', () => {
    render(<App />);

    expect(screen.getByRole('link', {name: 'Skip to content'})).toHaveAttribute('href', '#main');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('navigation', {name: 'Sections'})).toBeInTheDocument();

    const sectionHeadings = [
      'Experience',
      'Expertise',
      'Selected work',
      'Writing',
      'About',
      'Let’s talk.',
    ];
    for (const name of sectionHeadings) {
      expect(screen.getByRole('heading', {level: 2, name})).toBeInTheDocument();
    }

    expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2027 Michael Avoyan');
  });

  it('opens every external http(s) link in a new tab with safe rel attributes', () => {
    render(<App />);

    const externalLinks = screen
      .getAllByRole('link')
      .filter((link) => /^https?:\/\//.test(link.getAttribute('href') ?? ''));

    expect(externalLinks.length).toBeGreaterThan(10);
    for (const link of externalLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('opens every resume PDF link in a new tab safely', () => {
    render(<App />);

    const pdfLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href') === SITE.resume);

    expect(pdfLinks).toHaveLength(4);
    for (const link of pdfLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('shows the "Email me" call to action only once', () => {
    render(<App />);
    expect(screen.getAllByRole('link', {name: 'Email me'})).toHaveLength(1);
  });

  it('keeps a single h1 and makes every nav target present', () => {
    render(<App />);

    expect(screen.getAllByRole('heading', {level: 1})).toHaveLength(1);

    const nav = screen.getByRole('navigation', {name: 'Sections'});
    const navTargets = Array.from(nav.querySelectorAll('a')).flatMap((anchor) => {
      const href = anchor.getAttribute('href');
      return href === null ? [] : [href];
    });
    expect(navTargets).toEqual(['#experience', '#expertise', '#work', '#writing', '#about']);
    for (const target of [...navTargets, '#contact']) {
      expect(document.querySelector(target)).not.toBeNull();
    }
  });
});
