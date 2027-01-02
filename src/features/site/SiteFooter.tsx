import {ExternalLink} from '../../components/ExternalLink';
import {cx} from '../../components/cx';
import {FOOTER_LINKS} from '../../shared/site';
import layout from '../../styles/layout.module.css';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={cx(layout.wrap, styles.inner)}>
        <a className={styles.brand} href="#top">
          <img src="/assets/logo-white.png" alt="" width="30" height="21" />
          <span>© 2027 Michael Avoyan</span>
        </a>
        <ul className={styles.links}>
          {FOOTER_LINKS.map((link) => (
            <li key={link.label}>
              <ExternalLink href={link.href} newTab={link.newTab === true}>
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
