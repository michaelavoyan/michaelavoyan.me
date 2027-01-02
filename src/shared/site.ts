// The resume URL is versioned with the first 8 hex chars of the PDF's sha256 so a
// replaced CV gets a new URL and bypasses the default Pages browser cache.
// tests/cv-sync.test.ts enforces the match.
export const CV_VERSION = 'e9607cbb';

export const SITE = {
  email: 'michael.avoyan@gmail.com',
  phone: '+972 545493077',
  phoneHref: 'tel:+972545493077',
  resume: `/files/michael-avoyan-resume.pdf?v=${CV_VERSION}`,
  links: {
    jobjade: 'https://jobjade.com/',
    jobjadeSource: 'https://github.com/michaelavoyan/JobJade',
    github: 'https://github.com/michaelavoyan',
    linkedin: 'https://www.linkedin.com/in/michael-avoyan/',
    medium: 'https://medium.com/@michael.avoyan',
    certifications: 'https://www.linkedin.com/in/michael-avoyan/details/certifications/',
    recommendations:
      'https://www.linkedin.com/in/michael-avoyan/details/recommendations/?detailScreenTabIndex=0',
  },
} as const;

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {label: 'Experience', href: '#experience'},
  {label: 'Expertise', href: '#expertise'},
  {label: 'Work', href: '#work'},
  {label: 'Writing', href: '#writing'},
  {label: 'About', href: '#about'},
];

export interface FooterLink {
  readonly label: string;
  readonly href: string;
  readonly newTab?: boolean;
}

export const FOOTER_LINKS: readonly FooterLink[] = [
  {label: 'GitHub', href: SITE.links.github},
  {label: 'LinkedIn', href: SITE.links.linkedin},
  {label: 'Medium', href: SITE.links.medium},
  {label: 'Email', href: `mailto:${SITE.email}`},
  {label: 'CV (PDF)', href: SITE.resume, newTab: true},
];
