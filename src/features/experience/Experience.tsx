import {ExternalLink} from '../../components/ExternalLink';
import {SectionIntro} from '../../components/SectionIntro';
import layout from '../../styles/layout.module.css';
import {SITE} from '../../shared/site';
import {EARLIER_ROLES, FEATURED_ROLES, type Role} from './roles';
import styles from './Experience.module.css';
import {cx} from '../../components/cx';

function Company({role}: {role: Role}) {
  if (role.companyUrl === undefined) {
    return <span className={styles.company}>{role.company}</span>;
  }

  return (
    <ExternalLink className={styles.companyLink} href={role.companyUrl}>
      {role.company}
    </ExternalLink>
  );
}

function FeaturedRole({role}: {role: Role}) {
  return (
    <article className={styles.role}>
      <p className={styles.period}>{role.period}</p>
      <h3 className={styles.title}>
        {role.title} · <Company role={role} />
      </h3>
      <p className={styles.bodyText}>{role.body}</p>
      {role.stack !== undefined && <p className={styles.stack}>{role.stack}</p>}
    </article>
  );
}

function EarlierRole({role}: {role: Role}) {
  return (
    <article className={styles.roleCompact}>
      <p className={styles.period}>{role.period}</p>
      <div>
        <h4 className={styles.compactTitle}>
          {role.title} · <Company role={role} />
        </h4>
        <p className={styles.bodyText}>{role.body}</p>
      </div>
    </article>
  );
}

export function Experience() {
  return (
    <section
      className={cx(layout.section, layout.rule)}
      id="experience"
      aria-labelledby="experience-title"
    >
      <div className={cx(layout.wrap, layout.grid)}>
        <SectionIntro
          id="experience-title"
          title="Experience"
          lead="Nineteen years across mobile, platform and backend, from feature phones to AI agents."
        >
          <ExternalLink className={styles.introLink} href={SITE.resume} newTab>
            Full CV (PDF)
          </ExternalLink>
        </SectionIntro>

        <div className={layout.body}>
          <div className={styles.roles}>
            {FEATURED_ROLES.map((role) => (
              <FeaturedRole key={role.id} role={role} />
            ))}
          </div>

          <h3 className={styles.sub}>Earlier roles</h3>
          <div className={cx(styles.roles, styles.rolesCompact)}>
            {EARLIER_ROLES.map((role) => (
              <EarlierRole key={role.id} role={role} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
