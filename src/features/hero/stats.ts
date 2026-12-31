export interface HeroStat {
  readonly value: string;
  readonly label: string;
}

export const HERO_STATS: readonly HeroStat[] = [
  {value: '19+', label: 'years in software'},
  {value: '9+', label: 'years leading teams'},
  {value: '20', label: 'engineers in my largest team'},
];
