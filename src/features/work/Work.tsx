import {ExternalLink} from '../../components/ExternalLink';
import {SectionIntro} from '../../components/SectionIntro';
import layout from '../../styles/layout.module.css';
import {PROJECTS, type Project} from './projects';
import styles from './Work.module.css';
import {cx} from '../../components/cx';

function ProjectEntry({project}: {project: Project}) {
  return (
    <article className={styles.project}>
      <div className={styles.projectHead}>
        <h3>
          {project.href === undefined ? (
            project.title
          ) : (
            <ExternalLink href={project.href}>{project.title}</ExternalLink>
          )}
        </h3>
        <span className={styles.meta}>{project.meta}</span>
      </div>
      <p className={styles.summary}>{project.summary}</p>
      {project.stack !== undefined && <p className={styles.stack}>{project.stack}</p>}
      {project.links.length > 0 && (
        <div className={styles.links}>
          {project.links.map((link) => (
            <ExternalLink key={link.href} className={styles.pillLink} href={link.href}>
              {link.label}
            </ExternalLink>
          ))}
        </div>
      )}
    </article>
  );
}

export function Work() {
  return (
    <section className={cx(layout.section, styles.work)} id="work" aria-labelledby="work-title">
      <div className={cx(layout.wrap, layout.grid)}>
        <SectionIntro
          id="work-title"
          title="Selected work"
          lead="Products I have built, and SDKs other teams build on."
          tone="onDark"
        />
        <div className={layout.body}>
          {PROJECTS.map((project) => (
            <ProjectEntry key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
