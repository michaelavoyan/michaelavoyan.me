export interface Post {
  readonly id: string;
  readonly datetime: string;
  readonly dateLabel: string;
  readonly title: string;
  readonly href: string;
  readonly summary: string;
}

export const POSTS: readonly Post[] = [
  {
    id: 'sdk-architecture',
    datetime: '2026-10-15',
    dateLabel: 'Oct 2026',
    title: 'When AI Makes Code Cheaper, SDK Architecture Matters More',
    href: 'https://medium.com/@michael.avoyan/when-ai-makes-code-cheaper-sdk-architecture-matters-more-7bcfecb4e5e3',
    summary:
      'AI can write the implementation. It cannot decide what stays stable, what consumers may rely on, or how an abstraction survives change.',
  },
  {
    id: 'ai-development-loops',
    datetime: '2026-06-29',
    dateLabel: 'Jun 2026',
    title: 'Mastering AI Development Loops',
    href: 'https://medium.com/@michael.avoyan/mastering-ai-development-loops-8639212f635b',
    summary:
      'Why the engineers getting different results treat AI interaction as a process with verifiable artifacts, not a transaction.',
  },
  {
    id: 'scalable-mobile-ai',
    datetime: '2026-02-15',
    dateLabel: 'Feb 2026',
    title: 'Building Scalable Mobile Apps with AI Coding Assistants',
    href: 'https://medium.com/@michael.avoyan/building-scalable-mobile-apps-with-cursor-ai-de335e9234f0',
    summary:
      'Instruction files, prompt templates, architectural guidance and refactoring workflows for Android and iOS teams.',
  },
];
