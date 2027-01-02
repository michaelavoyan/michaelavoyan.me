import {ExternalLink} from '../../components/ExternalLink';
import {SectionIntro} from '../../components/SectionIntro';
import layout from '../../styles/layout.module.css';
import {FACTS} from './facts';
import styles from './About.module.css';
import {cx} from '../../components/cx';

export function About() {
  return (
    <section className={cx(layout.section, layout.rule)} id="about" aria-labelledby="about-title">
      <div className={cx(layout.wrap, layout.grid)}>
        <SectionIntro
          id="about-title"
          title="About"
          lead="The short version of how I work and what I care about."
        />

        <div className={layout.body}>
          <div className={styles.prose}>
            <p>
              <strong>Software engineering leadership.</strong> I combine technical expertise,
              strategic thinking and people leadership to drive business growth through AI and
              engineering excellence — 20 years of engineering and 10 years of leadership across
              mobile, frontend and backend. Today I run JobJade, the local-first AI job-search
              product I founded; before that I led teams of 20 engineers at Cardo Systems and
              client-side engineering at Velocity Career Labs.
            </p>
            <p>
              <strong>AI-driven engineering.</strong> The interesting question is no longer whether
              an assistant can write a function. It is whether a team of twenty can keep quality,
              review and delivery under control while output rises. I build that system: agentic
              workflows with defined loops, custom agents, skills and rules that encode a
              codebase&rsquo;s conventions, and guardrails in CI so speed does not turn into rework.
            </p>
            <p>
              <strong>Platforms and SDKs.</strong> I started in software development in 2007 and
              never really left: Android, iOS, tvOS, Fire TV and web SDKs; video advertising and
              playback with VAST/VPAID, DRM and adaptive streaming; a verifiable-credential wallet
              on Kotlin Multiplatform, with the SDKs submitted for inclusion in the Linux Foundation
              Decentralized Trust (LFDT). SDK work teaches a specific discipline — your
              consumer&rsquo;s lifecycle and constraints are part of your design whether you plan
              for them or not.
            </p>
            <p>
              <strong>Architecture and craft.</strong> Clean Architecture, SOLID and TDD are how a
              codebase stays cheap to change. I care about boundaries, contracts, and the difference
              between code that is easy to generate and code that is safe to depend on.
            </p>
          </div>

          <dl className={styles.facts}>
            {FACTS.map((fact) => (
              <div key={fact.term}>
                <dt>{fact.term}</dt>
                <dd>
                  {fact.link === undefined ? (
                    fact.description
                  ) : (
                    <ExternalLink href={fact.link.href}>{fact.link.label}</ExternalLink>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
