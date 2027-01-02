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
    datetime: '2026-10-15T11:25:13+00:00',
    dateLabel: 'Oct 2026',
    title: 'When AI Makes Code Cheaper, SDK Architecture Matters More',
    href: 'https://medium.com/@michael.avoyan/when-ai-makes-code-cheaper-sdk-architecture-matters-more-7bcfecb4e5e3',
    summary:
      'AI can write the implementation. It cannot decide what stays stable, what consumers may rely on, or how an abstraction survives change.',
  },
  {
    id: 'ai-development-loops',
    datetime: '2026-06-29T17:19:40+00:00',
    dateLabel: 'Jun 2026',
    title: 'Mastering AI Development Loops',
    href: 'https://medium.com/@michael.avoyan/mastering-ai-development-loops-8639212f635b',
    summary:
      'Why the engineers getting different results treat AI interaction as a process with verifiable artifacts, not a transaction.',
  },
  {
    id: 'scalable-mobile-ai',
    datetime: '2026-02-15T15:51:54+00:00',
    dateLabel: 'Feb 2026',
    title: 'Building Scalable Mobile Apps with AI Coding Assistants',
    href: 'https://medium.com/@michael.avoyan/building-scalable-mobile-apps-with-cursor-ai-de335e9234f0',
    summary:
      'Instruction files, prompt templates, architectural guidance and refactoring workflows for Android and iOS teams.',
  },
  {
    id: 'ktor-backend',
    datetime: '2024-11-03T10:34:41+00:00',
    dateLabel: 'Nov 2024',
    title: 'Mastering Kotlin Ktor for Backend Development',
    href: 'https://medium.com/@michael.avoyan/mastering-kotlin-ktor-for-backend-development-8c4e5573ee72',
    summary:
      'A practical guide to Ktor, Kotlin’s lightweight framework for asynchronous servers and clients, and how to use it for backend development.',
  },
  {
    id: 'fastify',
    datetime: '2024-09-08T18:40:08+00:00',
    dateLabel: 'Sep 2024',
    title: 'Mastering Fastify',
    href: 'https://medium.com/@michael.avoyan/mastering-fastify-be9b59892da0',
    summary:
      'A practical look at Fastify, the high-performance Node.js web framework: speed, plugin architecture and building APIs of any size.',
  },
  {
    id: 'software-development-manager',
    datetime: '2024-07-06T15:25:59+00:00',
    dateLabel: 'Jul 2024',
    title: 'Mastering the Role of a Multidisciplinary Software Development Manager',
    href: 'https://medium.com/@michael.avoyan/mastering-the-role-of-a-multidisciplinary-software-development-manager-a95125c31993',
    summary:
      'What it takes to lead multidisciplinary teams and bring different technologies together into a smooth, consistent product experience.',
  },
  {
    id: 'coroutine-flows',
    datetime: '2023-12-29T21:45:11+00:00',
    dateLabel: 'Dec 2023',
    title: 'Mastering Kotlin’s Coroutine Flows',
    href: 'https://medium.com/@michael.avoyan/mastering-koltins-coroutine-flows-383d55a4857a',
    summary:
      'How Kotlin coroutine flows work and the best practices for working with asynchronous streams.',
  },
  {
    id: 'jwt-nimbus-jose',
    datetime: '2023-12-01T23:51:38+00:00',
    dateLabel: 'Dec 2023',
    title: 'Mastering JWT with Nimbus JOSE library',
    href: 'https://medium.com/@michael.avoyan/mastering-jwt-with-nimbus-jose-library-981b98747e36',
    summary:
      'Handling authentication and authorization with JSON Web Tokens using the Nimbus JOSE + JWT library.',
  },
  {
    id: 'first-kotlin-coroutines',
    datetime: '2023-11-10T20:53:03+00:00',
    dateLabel: 'Nov 2023',
    title: 'Making the First Steps in Learning Kotlin Coroutines',
    href: 'https://medium.com/@michael.avoyan/making-the-first-steps-in-learning-kotlin-coroutines-653d89034ff8',
    summary:
      'A step-by-step introduction to Kotlin coroutines with practical examples for getting started.',
  },
  {
    id: 'mobile-architectures',
    datetime: '2023-04-26T19:39:36+00:00',
    dateLabel: 'Apr 2023',
    title: 'The Most Popular Architectures in Mobile Applications Development',
    href: 'https://medium.com/@michael.avoyan/the-most-popular-architectures-in-mobile-applications-development-e35e6b8b5c6a',
    summary:
      'How to choose a mobile architecture — MVC, MVVM, MVI, Viper and Clean Architecture — based on team experience, app complexity and long-term goals.',
  },
];
