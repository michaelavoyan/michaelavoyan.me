import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SectionIntro} from './SectionIntro';

describe('SectionIntro', () => {
  it('renders the section heading with the requested id and lead text', () => {
    render(<SectionIntro id="experience-title" title="Experience" lead="Nineteen years." />);

    const heading = screen.getByRole('heading', {level: 2, name: 'Experience'});
    expect(heading).toHaveAttribute('id', 'experience-title');
    expect(screen.getByText('Nineteen years.')).toBeInTheDocument();
  });

  it('renders children after the lead', () => {
    render(
      <SectionIntro id="x" title="Title" lead="Lead">
        <a href="/files/cv.pdf">Full CV</a>
      </SectionIntro>,
    );
    expect(screen.getByRole('link', {name: 'Full CV'})).toBeInTheDocument();
  });

  it('renders with the onDark tone without changing its content', () => {
    render(<SectionIntro id="x" title="Title" lead="Lead" tone="onDark" />);
    expect(screen.getByRole('heading', {level: 2, name: 'Title'})).toBeInTheDocument();
    expect(screen.getByText('Lead')).toBeInTheDocument();
  });
});
