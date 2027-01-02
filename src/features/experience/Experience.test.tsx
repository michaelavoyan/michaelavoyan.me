import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SITE} from '../../shared/site';
import {Experience} from './Experience';
import {EARLIER_ROLES, FEATURED_ROLES} from './roles';

describe('Experience', () => {
  it('renders every featured and earlier role as an article', () => {
    render(<Experience />);

    expect(screen.getByRole('heading', {level: 2, name: 'Experience'})).toBeInTheDocument();
    expect(
      screen.getByText(
        'Twenty years across mobile, frontend and backend, from feature phones to AI agents.',
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(
      FEATURED_ROLES.length + EARLIER_ROLES.length,
    );
    expect(screen.getByRole('heading', {level: 3, name: 'Earlier roles'})).toBeInTheDocument();
  });

  it('does not render stack lines under the roles', () => {
    render(<Experience />);
    expect(
      screen.queryByText('Kotlin Multiplatform, Android, iOS, React Native, Node.js'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        'TypeScript, React, Node.js, Cloudflare Workers, SQLite/OPFS, multi-agent workflows',
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Engineering management, AI adoption, delivery and release'),
    ).not.toBeInTheDocument();
  });

  it('links each employer that has a url and keeps plain names otherwise', () => {
    render(<Experience />);

    expect(screen.getByRole('link', {name: 'JobJade'})).toHaveAttribute(
      'href',
      'https://jobjade.com/',
    );
    expect(screen.getByRole('link', {name: 'Cardo Systems'})).toHaveAttribute(
      'href',
      'https://www.cardosystems.com',
    );
    expect(screen.getByRole('link', {name: 'Velocity Career Labs'})).toHaveAttribute(
      'href',
      'https://velocitycareerlabs.com',
    );
    expect(screen.getByRole('link', {name: 'REDspace'})).toHaveAttribute(
      'href',
      'https://www.redspace.com',
    );
    expect(screen.getByRole('link', {name: 'Pelephone Ltd'})).toHaveAttribute(
      'href',
      'https://www.pelephone.co.il',
    );

    const artimedia = screen.getByRole('heading', {
      level: 3,
      name: /Software Team Lead \| Ad Infrastructure/,
    });
    expect(within(artimedia).getByText('Artimedia')).toBeInTheDocument();
    expect(within(artimedia).queryByRole('link')).not.toBeInTheDocument();
  });

  it('places Artimedia with the featured roles and starts earlier roles at Exent', () => {
    render(<Experience />);

    const earlierHeading = screen.getByRole('heading', {level: 3, name: 'Earlier roles'});
    const artimedia = screen.getByRole('heading', {
      level: 3,
      name: /Software Team Lead \| Ad Infrastructure/,
    });
    const exent = screen.getByRole('heading', {level: 4, name: /Tech Lead \(Consultant\)/});
    const featured = screen
      .getAllByRole('article')
      .filter((article) => article.contains(artimedia));

    expect(featured).toHaveLength(1);
    expect(
      artimedia.compareDocumentPosition(earlierHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      exent.compareDocumentPosition(earlierHeading) & Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
  });

  it('offers the full CV as a PDF', () => {
    render(<Experience />);
    const cv = screen.getByRole('link', {name: 'Full CV (PDF)'});
    expect(cv).toHaveAttribute('href', SITE.resume);
    expect(cv).toHaveAttribute('target', '_blank');
    expect(cv).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
