import {ExternalLink} from '../../components/ExternalLink';
import {SectionIntro} from '../../components/SectionIntro';
import layout from '../../styles/layout.module.css';
import {SITE} from '../../shared/site';
import {POSTS} from './posts';
import styles from './Writing.module.css';
import {cx} from '../../components/cx';

export function Writing() {
  return (
    <section className={layout.section} id="writing" aria-labelledby="writing-title">
      <div className={cx(layout.wrap, layout.grid)}>
        <SectionIntro
          id="writing-title"
          title="Writing"
          lead="Notes on AI-assisted engineering, SDK architecture and mobile delivery."
        />

        <div className={layout.body}>
          <div className={styles.posts}>
            {POSTS.map((post) => (
              <article key={post.id} className={styles.post}>
                <p className={styles.date}>
                  <time dateTime={post.datetime}>{post.dateLabel}</time>
                </p>
                <div>
                  <h3>
                    <ExternalLink href={post.href}>{post.title}</ExternalLink>
                  </h3>
                  <p className={styles.summary}>{post.summary}</p>
                </div>
              </article>
            ))}
          </div>
          <ExternalLink className={styles.moreLink} href={SITE.links.medium}>
            More on Medium
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}
