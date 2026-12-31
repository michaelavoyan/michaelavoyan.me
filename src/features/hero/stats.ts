export interface HeroStat {
  readonly value: string;
  readonly label: string;
}

export const HERO_STATS: readonly HeroStat[] = [
  {value: '20', label: 'years of engineering'},
  {value: '10', label: 'years of leadership'},
  {value: '20', label: 'engineers in my largest team'},
];
