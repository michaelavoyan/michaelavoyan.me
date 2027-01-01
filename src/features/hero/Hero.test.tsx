import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SITE} from '../../shared/site';
import {Hero} from './Hero';

describe('Hero', () => {
  it('presents name, role, hook and availability above everything else', () => {
    render(<Hero />);

    const heading = screen.getByRole('heading', {level: 1, name: 'Michael Avoyan'});
    expect(heading).toBeInTheDocument();
    expect(screen.getByText('Hands-On Engineering Manager')).toBeInTheDocument();
    expect(screen.getByText('AI-assisted Engineering')).toBeInTheDocument();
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
    expect(cv).toHaveAttribute('href', SITE.resume);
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

  it('places the portrait right after the name and before the role in document order', () => {
    render(<Hero />);
    const name = screen.getByRole('heading', {level: 1, name: 'Michael Avoyan'});
    const portrait = screen.getByRole('img', {name: 'Michael Avoyan'});
    const role = screen.getByText('Hands-On Engineering Manager');
    expect(name.compareDocumentPosition(portrait) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(portrait.compareDocumentPosition(role) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('lists the at-a-glance stats', () => {
    render(<Hero />);
    const stats = screen.getByRole('list', {name: 'At a glance'});
    const items = within(stats).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('20');
    expect(items[0]).toHaveTextContent('years of engineering');
    expect(items[1]).toHaveTextContent('10');
    expect(items[1]).toHaveTextContent('years of leadership');
    expect(items[2]).toHaveTextContent('20');
    expect(items[2]).toHaveTextContent('engineers in my largest team');
  });
});
