import {SITE} from '../../shared/site';

export interface FactLink {
  readonly href: string;
  readonly label: string;
}

export interface Fact {
  readonly term: string;
  readonly description: string;
  readonly link?: FactLink;
}

export const FACTS: readonly Fact[] = [
  {term: 'Based in', description: 'Israel'},
  {
    term: 'Languages',
    description: 'English (fluent), Hebrew (native), Russian (native), Georgian (intermediate)',
  },
  {
    term: 'Education',
    description: 'BSc in Computer Science, Tel-Aviv Jaffa Academic College',
  },
  {
    term: 'Military service',
    description: 'Staff Sergeant, Golani Infantry Brigade, Battalion 13 (IDF)',
  },
  {
    term: 'Volunteering',
    description: 'Legal assistant at Yedid, a civic and social organization',
  },
  {
    term: 'Phone',
    description: SITE.phone,
    link: {href: SITE.phoneHref, label: SITE.phone},
  },
  {
    term: 'Certifications',
    description: 'Full certification list on LinkedIn',
    link: {
      href: SITE.links.certifications,
      label: 'See the full list on LinkedIn',
    },
  },
  {
    term: 'Recommendations',
    description: 'Recommendations on LinkedIn',
    link: {
      href: SITE.links.recommendations,
      label: 'See recommendations on LinkedIn',
    },
  },
];
