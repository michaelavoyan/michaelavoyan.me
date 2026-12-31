import {ButtonLink} from '../../components/ButtonLink';
import {ExternalLink} from '../../components/ExternalLink';
import {cx} from '../../components/cx';
import {SITE} from '../../shared/site';
import layout from '../../styles/layout.module.css';
import styles from './Hero.module.css';
import {HERO_STATS} from './stats';

export function Hero() {
  return (
    <>
      <section className={styles.hero} id="top" aria-labelledby="hero-title">
        <div className={cx(layout.wrap, styles.grid)}>
          <div className={styles.lead}>
            <h1 className={styles.name} id="hero-title">
              <span className={styles.nameLine}>Michael</span>{' '}
              <span className={styles.nameLine}>
                Avoyan
                <span className={styles.nameDot} aria-hidden="true" />
              </span>
            </h1>
            <p className={styles.role}>
              Hands-On Engineering Manager
              <span className={styles.roleSep} aria-hidden="true">
                ·
              </span>
              <span className={styles.roleSpec}>Mobile, Platform, AI-assisted Engineering</span>
            </p>
            <p className={styles.deck}>I lead engineering teams and still build the hard parts.</p>
          </div>

          <div className={styles.body}>
            <p className={styles.text}>
              19+ years in software and 9+ leading multidisciplinary teams across mobile, frontend
              and backend. Today I am founder and AI architect of{' '}
              <ExternalLink href={SITE.links.jobjade}>JobJade</ExternalLink>, a local-first AI
              job-search product.
            </p>

            <div className={styles.actions}>
              <ButtonLink href={`mailto:${SITE.email}`}>Email me</ButtonLink>
              <ButtonLink href={SITE.resume} variant="ghost" newTab>
                Download CV (PDF)
              </ButtonLink>
            </div>

            <p className={styles.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              Based in Israel, open to hands-on engineering management and platform leadership roles
            </p>

            <p className={styles.trust}>
              <span className={styles.trustLabel}>Previously:</span> Cardo Systems, Velocity Career
              Labs, REDspace, Pelephone
            </p>
          </div>

          <figure className={styles.portrait}>
            <picture>
              <source
                type="image/webp"
                srcSet="/assets/portrait-520.webp 520w, /assets/portrait-860.webp 860w"
                sizes="(max-width: 900px) 280px, 420px"
              />
              <img
                src="/assets/portrait-860.jpg"
                alt="Michael Avoyan"
                width="860"
                height="860"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </figure>
        </div>
      </section>

      <section className={styles.proofBand}>
        <div className={layout.wrap}>
          <ul className={styles.proofList} aria-label="At a glance">
            {HERO_STATS.map((stat) => (
              <li key={stat.label}>
                <span className={styles.proofValue}>{stat.value}</span>
                <span className={styles.proofLabel}>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
