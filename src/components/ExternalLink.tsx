import type {AnchorHTMLAttributes, ReactNode} from 'react';

export interface ExternalLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'target' | 'rel'
> {
  href: string;
  /** Open in a new tab even when the URL is not external (for example a PDF asset). */
  newTab?: boolean;
  children: ReactNode;
}

export interface LinkTargetProps {
  readonly target?: '_blank';
  readonly rel?: 'noopener noreferrer';
}

/** True for absolute http(s) URLs that leave the site. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/**
 * The single place that decides which target/rel attributes a link gets:
 * external http(s) URLs always open in a new tab safely; internal links only
 * when newTab is requested (for example the resume PDF).
 */
export function linkTargetProps(href: string, newTab = false): LinkTargetProps {
  return isExternalHref(href) || newTab ? {target: '_blank', rel: 'noopener noreferrer'} : {};
}

/**
 * Anchor used for every link that may leave the site. target/rel are omitted
 * from its props and spread last, so callers can never override the derived
 * safe attributes.
 */
export function ExternalLink({href, newTab = false, children, ...rest}: ExternalLinkProps) {
  return (
    <a href={href} {...rest} {...linkTargetProps(href, newTab)}>
      {children}
    </a>
  );
}
