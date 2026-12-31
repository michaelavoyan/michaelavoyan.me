import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {PROJECTS} from './projects';
import {Work} from './Work';

describe('Work', () => {
  it('renders every project with its summary and links', () => {
    render(<Work />);

    expect(screen.getByRole('heading', {level: 2, name: 'Selected work'})).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(PROJECTS.length);

    for (const project of PROJECTS) {
      expect(screen.getByRole('heading', {level: 3, name: project.title})).toBeInTheDocument();
      expect(screen.getByText(project.summary)).toBeInTheDocument();
    }
  });

  it('opens project links in a new tab safely', () => {
    render(<Work />);

    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(screen.getByRole('link', {name: 'Visit jobjade.com'})).toHaveAttribute(
      'href',
      'https://jobjade.com',
    );
    expect(screen.getByRole('link', {name: 'Google Play'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.ma.appspot',
    );
  });

  it('shows AppSpot instead of ImageLoader', () => {
    render(<Work />);
    expect(screen.getByRole('heading', {level: 3, name: 'AppSpot'})).toBeInTheDocument();
    expect(screen.queryByText('ImageLoader')).not.toBeInTheDocument();
  });
});
