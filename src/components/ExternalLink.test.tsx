import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {ExternalLink, isExternalHref} from './ExternalLink';

describe('ExternalLink', () => {
  it('classifies only http(s) urls as external', () => {
    expect(isExternalHref('https://example.com')).toBe(true);
    expect(isExternalHref('http://example.com')).toBe(true);
    expect(isExternalHref('mailto:someone@example.com')).toBe(false);
    expect(isExternalHref('/files/cv.pdf')).toBe(false);
    expect(isExternalHref('#work')).toBe(false);
  });

  it('opens external links in a new tab with safe rel attributes', () => {
    render(<ExternalLink href="https://example.com">Example</ExternalLink>);

    const link = screen.getByRole('link', {name: 'Example'});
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
