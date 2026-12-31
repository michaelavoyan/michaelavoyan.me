import type {AnchorHTMLAttributes, ReactNode} from 'react';
import {isExternalHref} from './ExternalLink';
import {cx} from './cx';
import styles from './ButtonLink.module.css';

type ButtonVariant = 'primary' | 'ghost';
type ButtonSize = 'md' | 'sm';

export interface ButtonLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'className' | 'target' | 'rel'
> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Open in a new tab even when the URL is not external (for example a PDF asset). */
  newTab?: boolean;
  children: ReactNode;
}

/** Anchor styled as a button. External http(s) links open safely via the shared rule. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  newTab = false,
  children,
  ...rest
}: ButtonLinkProps) {
  const externalProps =
    isExternalHref(href) || newTab ? {target: '_blank', rel: 'noopener noreferrer'} : {};

  return (
    <a
      className={cx(styles.button, styles[variant], size === 'sm' && styles.small)}
      href={href}
      {...rest}
      {...externalProps}
    >
      {children}
    </a>
  );
}
