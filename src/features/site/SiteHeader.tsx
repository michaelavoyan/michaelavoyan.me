import {ButtonLink} from '../../components/ButtonLink';
import {cx} from '../../components/cx';
import {NAV_ITEMS} from '../../shared/site';
import {ThemeToggle} from './ThemeToggle';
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
        <div className={styles.controls}>
          <ThemeToggle />
          <ButtonLink href="#contact" size="sm">
            Contact
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
