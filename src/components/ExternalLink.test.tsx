import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {ExternalLink, isExternalHref, linkTargetProps} from './ExternalLink';

describe('ExternalLink', () => {
  it('classifies only http(s) urls as external', () => {
    expect(isExternalHref('https://example.com')).toBe(true);
    expect(isExternalHref('http://example.com')).toBe(true);
    expect(isExternalHref('mailto:someone@example.com')).toBe(false);
    expect(isExternalHref('/files/cv.pdf')).toBe(false);
    expect(isExternalHref('#work')).toBe(false);
  });

  it('derives the safe target attributes in one shared helper', () => {
    expect(linkTargetProps('https://example.com')).toEqual({
      target: '_blank',
      rel: 'noopener noreferrer',
    });
    expect(linkTargetProps('/files/cv.pdf', true)).toEqual({
      target: '_blank',
      rel: 'noopener noreferrer',
    });
    expect(linkTargetProps('mailto:someone@example.com')).toEqual({});
  });

  it('opens external links in a new tab with safe rel attributes', () => {
    render(<ExternalLink href="https://example.com">Example</ExternalLink>);

    const link = screen.getByRole('link', {name: 'Example'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('owns target and rel: callers cannot override them', () => {
    render(
      // @ts-expect-error target and rel are omitted from ExternalLinkProps on purpose
      <ExternalLink href="https://example.com" target="_self" rel="opener">
        Visit
      </ExternalLink>,
    );

    const link = screen.getByRole('link', {name: 'Visit'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('opens internal files in a new tab when newTab is requested', () => {
    render(
      <ExternalLink href="/files/cv.pdf" newTab>
        CV
      </ExternalLink>,
    );
    const link = screen.getByRole('link', {name: 'CV'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps non-http links in the same tab', () => {
    render(<ExternalLink href="mailto:someone@example.com">Email</ExternalLink>);

    const link = screen.getByRole('link', {name: 'Email'});
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });
});
