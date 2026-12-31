import type {AnchorHTMLAttributes, ReactNode} from 'react';
import {linkTargetProps} from './ExternalLink';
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

/** Anchor styled as a button. Safe target/rel attributes come from the shared link rule. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  newTab = false,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a
      className={cx(styles.button, styles[variant], size === 'sm' && styles.small)}
      href={href}
      {...rest}
      {...linkTargetProps(href, newTab)}
    >
      {children}
    </a>
  );
}
