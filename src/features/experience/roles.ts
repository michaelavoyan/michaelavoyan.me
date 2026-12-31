export interface Role {
  readonly id: string;
  readonly period: string;
  readonly title: string;
  readonly company: string;
  readonly companyUrl?: string;
  readonly body: string;
  readonly stack?: string;
}

export const FEATURED_ROLES: readonly Role[] = [
  {
    id: 'jobjade',
    period: 'Nov 2026 – Present',
    title: 'Founder & AI Architect',
    company: 'JobJade',
    companyUrl: 'https://jobjade.com',
    body: 'Building a local-first AI job-search product: it turns a CV into a planned search and an explainable, ranked shortlist, with candidate data kept in the browser. I designed the AI pipeline end to end — profile extraction, search planning, company discovery across public job APIs, enrichment, LLM scoring with rationales, feedback-driven ranking — and a privacy-first architecture with no account, no server-side profile, no tracking cookies, browser-local storage (SQLite/OPFS + IndexedDB) and provider keys held in a Cloudflare Worker. Ships in public with an agentic engineering workflow: custom architect and code-reviewer, security, documentation, release and production agents, persisted review loops, strict agent permissions and automated CI/deploy gates; currently focused on the Israeli market as an early-stage product.',
    stack: 'TypeScript, React, Node.js, Cloudflare Workers, SQLite/OPFS, multi-agent workflows',
  },
  {
    id: 'cardo',
    period: 'Oct 2025 – Jul 2026',
    title: 'Software Engineering Manager',
    company: 'Cardo Systems',
    companyUrl: 'https://www.cardosystems.com',
    body: 'Managed multidisciplinary teams of 20 engineers across software development, QA and project management. Led an AI-driven engineering transformation — agentic development workflows, custom AI agents, reusable skills and context-aware rules — while owning engineering strategy, architecture, end-to-end delivery and release management. Established engineering best practices across AI-assisted development, DevOps and automation.',
    stack: 'Engineering management, AI adoption, delivery and release',
  },
  {
    id: 'velocity',
    period: 'Mar 2021 – Sep 2025',
    title: 'Head of Client-Side Engineering',
    company: 'Velocity Career Labs',
    companyUrl: 'https://velocitycareerlabs.com',
    body: 'Led a multidisciplinary team of 5 engineers across mobile, frontend and backend while staying hands-on on architecture and cross-platform development for products serving hundreds of thousands of users. Drove AI adoption across the software development lifecycle, established Clean Architecture, SOLID and TDD practices, and delivered the Velocity Career Wallet (iOS and Android), VerifyMyCreds.com and the Velocity Network Registrar on Kotlin Multiplatform, native and React Native.',
    stack: 'Kotlin Multiplatform, Android, iOS, React Native, Node.js',
  },
  {
    id: 'redspace',
    period: 'Sep 2019 – Dec 2020',
    title: 'Lead Software Engineer',
    company: 'REDspace',
    companyUrl: 'https://www.redspace.com',
    body: 'Led engineering for high-performance video playback SDKs for MTV, VH1, Comedy Central and Paramount — DRM, offline caching, adaptive streaming and analytics. Modernized legacy codebases with Clean Architecture and SOLID, cutting critical crashes; the SDKs power production apps with millions of active users.',
  },
];

export const EARLIER_ROLES: readonly Role[] = [
  {
    id: 'artimedia',
    period: 'May 2016 – Aug 2019',
    title: 'Software Team Lead, Ad Infrastructure',
    company: 'Artimedia',
    body: 'Led a multidisciplinary team of 2 engineers building B2B video advertising infrastructure across Android, iOS, tvOS, Fire TV and web: dynamic ad insertion, VAST/VPAID, ad tracking and playback optimization. The reusable SDKs shipped in Mako, Walla, Arutz 12+, Reshet 13, HOT Play, NEXT TV, Globes and Israel Hayom.',
  },
  {
    id: 'exent',
    period: 'Mar 2015 – Nov 2015',
    title: 'Tech Lead (Consultant)',
    company: 'Exent',
    body: 'Led technical design and delivery of customized Android storefronts and content distribution platforms for OEM partners in China — in-app purchases, application updates, billing and dynamic content rendering, localized for partner requirements.',
  },
  {
    id: 'pelephone',
    period: 'Jan 2011 – Apr 2016',
    title: 'Tech Lead',
    company: 'Pelephone',
    companyUrl: 'https://www.pelephone.co.il',
    body: 'Led flagship consumer apps on Android and iOS serving millions of active users, including Musix, My Pelephone, Fun Dial and Pelephone Launcher. Built a custom audio streaming engine with adaptive bitrate, buffering optimization and offline caching.',
  },
  {
    id: 'zedmobile',
    period: 'Sep 2007 – Dec 2010',
    title: 'Software Developer',
    company: 'ZedMobile',
    body: 'Developed BREW mobile applications in C++ and backend services in C# and ASP.NET.',
  },
];
