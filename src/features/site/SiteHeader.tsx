import {ButtonLink} from '../../components/ButtonLink';
import {cx} from '../../components/cx';
import {NAV_ITEMS, SITE} from '../../shared/site';
import layout from '../../styles/layout.module.css';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={cx(layout.wrap, styles.inner)}>
        <a className={styles.wordmark} href="#top" aria-label="Michael Avoyan, back to top">
          <img src="/assets/logo-mark.png" alt="" width="37" height="26" />
          <span>Michael Avoyan</span>
        </a>
        <nav aria-label="Sections">
          <ul className={styles.navLinks}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href={`mailto:${SITE.email}`} size="sm">
          Email me
        </ButtonLink>
      </div>
    </header>
  );
}
