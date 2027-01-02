import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {FOOTER_LINKS} from '../../shared/site';
import {SiteFooter} from './SiteFooter';

describe('SiteFooter', () => {
  it('shows the copyright and every footer link', () => {
    render(<SiteFooter />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('© 2027 Michael Avoyan');

    for (const link of FOOTER_LINKS) {
      expect(screen.getByRole('link', {name: link.label})).toHaveAttribute('href', link.href);
    }
  });

  it('opens external footer links in a new tab safely', () => {
    render(<SiteFooter />);

    const github = screen.getByRole('link', {name: 'GitHub'});
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');

    const cv = screen.getByRole('link', {name: 'CV (PDF)'});
    expect(cv).toHaveAttribute('target', '_blank');
    expect(cv).toHaveAttribute('rel', 'noopener noreferrer');

    const email = screen.getByRole('link', {name: 'Email'});
    expect(email).not.toHaveAttribute('target');
  });
});
