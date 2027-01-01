import {ButtonLink} from '../../components/ButtonLink';
import {SITE} from '../../shared/site';
import layout from '../../styles/layout.module.css';
import styles from './Contact.module.css';

export function Contact() {
  return (
    <section className={styles.contact} id="contact" aria-labelledby="contact-title">
      <div className={layout.wrap}>
        <h2 id="contact-title">
          Let&rsquo;s talk
          <span className={styles.dot}>.</span>
        </h2>
        <p>
          I am open to hands-on engineering management and platform leadership roles. Email is the
          fastest way to reach me.
        </p>
        <div className={styles.actions}>
          <ButtonLink href={`mailto:${SITE.email}`}>{SITE.email}</ButtonLink>
          <ButtonLink href={SITE.links.linkedin} variant="ghost" newTab>
            LinkedIn
          </ButtonLink>
          <ButtonLink href={SITE.resume} variant="ghost" newTab>
            Download CV (PDF)
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
