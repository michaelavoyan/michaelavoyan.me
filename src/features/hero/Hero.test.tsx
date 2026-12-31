import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Hero} from './Hero';

describe('Hero', () => {
  it('presents name, role, hook and availability above everything else', () => {
    render(<Hero />);

    const heading = screen.getByRole('heading', {level: 1, name: 'Michael Avoyan'});
    expect(heading).toBeInTheDocument();
    expect(screen.getByText('Hands-On Engineering Manager')).toBeInTheDocument();
    expect(screen.getByText('Mobile, Platform, AI-assisted Engineering')).toBeInTheDocument();
    expect(
      screen.getByText('I lead engineering teams and still build the hard parts.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Based in Israel, open to hands-on engineering management and platform leadership roles',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Previously:')).toBeInTheDocument();
  });

  it('links to email, the resume PDF and JobJade', () => {
    render(<Hero />);

    expect(screen.getByRole('link', {name: 'Email me'})).toHaveAttribute(
      'href',
      'mailto:michael.avoyan@gmail.com',
    );

    const cv = screen.getByRole('link', {name: 'Download CV (PDF)'});
    expect(cv).toHaveAttribute('href', '/files/michael-avoyan-resume.pdf');
    expect(cv).toHaveAttribute('target', '_blank');
    expect(cv).toHaveAttribute('rel', 'noopener noreferrer');

    const jobJade = screen.getByRole('link', {name: 'JobJade'});
    expect(jobJade).toHaveAttribute('href', 'https://jobjade.com');
  });

  it('shows the portrait with meaningful alt text', () => {
    render(<Hero />);
    expect(screen.getByRole('img', {name: 'Michael Avoyan'})).toHaveAttribute(
      'src',
      '/assets/portrait-860.jpg',
    );
  });

  it('lists the at-a-glance stats', () => {
    render(<Hero />);
    const stats = screen.getByRole('list', {name: 'At a glance'});
    expect(within(stats).getByText('19+')).toBeInTheDocument();
    expect(within(stats).getByText('years in software')).toBeInTheDocument();
    expect(within(stats).getByText('9+')).toBeInTheDocument();
    expect(within(stats).getByText('years leading teams')).toBeInTheDocument();
    expect(within(stats).getByText('20')).toBeInTheDocument();
    expect(within(stats).getByText('engineers in my largest team')).toBeInTheDocument();
  });
});
