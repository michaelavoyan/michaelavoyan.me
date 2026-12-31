import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {ButtonLink} from './ButtonLink';

describe('ButtonLink', () => {
  it('renders an internal anchor without target or rel', () => {
    render(<ButtonLink href="mailto:someone@example.com">Email me</ButtonLink>);

    const link = screen.getByRole('link', {name: 'Email me'});
    expect(link).toHaveAttribute('href', 'mailto:someone@example.com');
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('opens http(s) links in a new tab safely', () => {
    render(<ButtonLink href="https://example.com">Visit</ButtonLink>);

    const link = screen.getByRole('link', {name: 'Visit'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('owns target and rel: callers cannot override them', () => {
    render(
      // @ts-expect-error target and rel are omitted from ButtonLinkProps on purpose
      <ButtonLink href="https://example.com" target="_self" rel="opener">
        Visit
      </ButtonLink>,
    );

    const link = screen.getByRole('link', {name: 'Visit'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('opens internal files in a new tab safely when newTab is requested', () => {
    render(
      <ButtonLink href="/files/cv.pdf" variant="ghost" size="sm" newTab>
        CV
      </ButtonLink>,
    );
    const link = screen.getByRole('link', {name: 'CV'});
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
