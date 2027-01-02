import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {About} from './About';
import {FACTS} from './facts';

describe('About', () => {
  it('describes how Michael works and what he cares about', () => {
    render(<About />);

    expect(screen.getByRole('heading', {level: 2, name: 'About'})).toBeInTheDocument();
    expect(
      screen.getByText(/I combine technical expertise, strategic thinking and people leadership/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Clean Architecture, SOLID and TDD/)).toBeInTheDocument();
    expect(screen.getByText(/I started in software development in 2007/)).toBeInTheDocument();
  });

  it('renders every fact and the LinkedIn certifications link', () => {
    render(<About />);

    for (const fact of FACTS) {
      expect(screen.getByText(fact.term)).toBeInTheDocument();
    }
    expect(screen.getByText('Tel-Aviv Jaffa Academic College', {exact: false})).toBeInTheDocument();
    const certs = screen.getByRole('link', {name: 'See the full list on LinkedIn'});
    expect(certs).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/michael-avoyan/details/certifications/',
    );
    expect(certs).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', {name: '+972 545493077'})).toHaveAttribute(
      'href',
      'tel:+972545493077',
    );
    const recommendations = screen.getByRole('link', {name: 'See recommendations on LinkedIn'});
    expect(recommendations).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/michael-avoyan/details/recommendations/?detailScreenTabIndex=0',
    );
    expect(recommendations).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
