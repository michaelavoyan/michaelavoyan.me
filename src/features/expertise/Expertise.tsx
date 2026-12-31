import {SectionIntro} from '../../components/SectionIntro';
import layout from '../../styles/layout.module.css';
import {EXPERTISE, TOOLKIT} from './areas';
import styles from './Expertise.module.css';
import {cx} from '../../components/cx';

export function Expertise() {
  return (
    <section
      className={cx(layout.section, layout.rule)}
      id="expertise"
      aria-labelledby="expertise-title"
    >
      <div className={cx(layout.wrap, layout.grid)}>
        <SectionIntro
          id="expertise-title"
          title="Expertise"
          lead="Where I bring depth: how software gets built, what gets built, and the team that keeps both true."
        />

        <div className={layout.body}>
          <div className={styles.list}>
            {EXPERTISE.map((area) => (
              <section key={area.id} className={styles.item} aria-labelledby={area.id}>
                <h3 id={area.id}>{area.title}</h3>
                <div>
                  <p className={styles.summary}>{area.summary}</p>
                  <ul className={styles.ticks}>
                    {area.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>

          <dl className={styles.toolkit} aria-label="Toolkit">
            {TOOLKIT.map((group) => (
              <div key={group.term}>
                <dt>{group.term}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
