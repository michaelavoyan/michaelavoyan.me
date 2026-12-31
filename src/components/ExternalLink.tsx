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

/** True for absolute http(s) URLs that leave the site. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/**
 * The single place that decides how external links open: new tab with safe rel attributes.
 * Use this for every http(s) link so target/rel can never drift apart from the URL.
 */
export function ExternalLink({href, newTab = false, children, ...rest}: ExternalLinkProps) {
  const externalProps =
    isExternalHref(href) || newTab ? {target: '_blank', rel: 'noopener noreferrer'} : {};
  return (
    <a href={href} {...externalProps} {...rest}>
      {children}
    </a>
  );
}
