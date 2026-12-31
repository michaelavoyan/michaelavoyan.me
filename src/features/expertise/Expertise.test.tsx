import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {EXPERTISE, TOOLKIT} from './areas';
import {Expertise} from './Expertise';

describe('Expertise', () => {
  it('renders each expertise area with its heading and bullets', () => {
    render(<Expertise />);

    expect(screen.getByRole('heading', {level: 2, name: 'Expertise'})).toBeInTheDocument();

    for (const area of EXPERTISE) {
      expect(screen.getByRole('heading', {level: 3, name: area.title})).toBeInTheDocument();
      for (const bullet of area.bullets) {
        expect(screen.getByText(bullet)).toBeInTheDocument();
      }
    }
  });

  it('lists the toolkit as term and description pairs', () => {
    render(<Expertise />);

    const toolkit = screen.getByLabelText('Toolkit');
    for (const group of TOOLKIT) {
      expect(toolkit).toHaveTextContent(group.term);
      expect(toolkit).toHaveTextContent(group.items);
    }
  });
});
