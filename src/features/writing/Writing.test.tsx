import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {POSTS} from './posts';
import {Writing} from './Writing';

describe('Writing', () => {
  it('lists every post with a machine-readable date and a link', () => {
    render(<Writing />);

    expect(screen.getByRole('heading', {level: 2, name: 'Writing'})).toBeInTheDocument();

    for (const post of POSTS) {
      const link = screen.getByRole('link', {name: post.title});
      expect(link).toHaveAttribute('href', post.href);
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(screen.getByText(post.summary)).toBeInTheDocument();
    }

    const dates = screen.getAllByText(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}$/);
    expect(dates).toHaveLength(POSTS.length);
    for (const [index, post] of POSTS.entries()) {
      expect(dates[index]).toHaveAttribute('datetime', post.datetime);
    }
  });

  it('links to the Medium profile for more posts', () => {
    render(<Writing />);
    expect(screen.getByRole('link', {name: 'More on Medium'})).toHaveAttribute(
      'href',
      'https://medium.com/@michael.avoyan',
    );
  });
});
