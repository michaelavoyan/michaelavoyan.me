import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SITE} from '../../shared/site';
import {Contact} from './Contact';

describe('Contact', () => {
  it('invites contact and exposes the email address as the primary action', () => {
    render(<Contact />);

    expect(screen.getByRole('heading', {level: 2, name: 'Let’s talk.'})).toBeInTheDocument();
    expect(screen.getByText(/open to hands-on engineering management/)).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'michael.avoyan@gmail.com'})).toHaveAttribute(
      'href',
      'mailto:michael.avoyan@gmail.com',
    );
    expect(screen.getByRole('link', {name: 'LinkedIn'})).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/michael-avoyan/',
    );
    expect(screen.getByRole('link', {name: 'LinkedIn'})).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', {name: 'LinkedIn'})).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(screen.getByRole('link', {name: 'Download CV (PDF)'})).toHaveAttribute(
      'href',
      SITE.resume,
    );
  });
});
