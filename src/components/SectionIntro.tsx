import type {ReactNode} from 'react';
import styles from './SectionIntro.module.css';
import {cx} from './cx';

type IntroTone = 'light' | 'onDark';

export interface SectionIntroProps {
  id: string;
  title: string;
  lead: string;
  tone?: IntroTone;
  children?: ReactNode;
}

/** Sticky left-hand heading block used by every content section. */
export function SectionIntro({id, title, lead, tone = 'light', children}: SectionIntroProps) {
  const className = cx(styles.intro, tone === 'onDark' && styles.onDark);

  return (
    <div className={className}>
      <h2 id={id}>{title}</h2>
      <p>{lead}</p>
      {children}
    </div>
  );
}
