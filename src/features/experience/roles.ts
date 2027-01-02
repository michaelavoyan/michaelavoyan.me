export interface Role {
  readonly id: string;
  readonly period: string;
  readonly title: string;
  readonly company: string;
  readonly companyUrl?: string;
  readonly body: string;
}

export const FEATURED_ROLES: readonly Role[] = [
  {
    id: 'jobjade',
    period: 'Nov 2026 – Present',
    title: 'Founder & AI Architect',
    company: 'JobJade',
    companyUrl: 'https://jobjade.com/',
    body: 'Founded and built a publicly available, local-first AI job-search product that turns a CV into a planned search and an explainable, ranked shortlist while storing candidate data in the browser. I designed the end-to-end AI pipeline — profile extraction, search planning, company discovery across public job APIs, enrichment, LLM scoring with rationales, feedback-driven ranking — and a privacy-first architecture: no account, no server-side profile, no tracking cookies, browser-local storage (SQLite/OPFS + IndexedDB) and a Cloudflare Worker that keeps provider keys out of the client. Established an agentic engineering workflow with custom architect and code-reviewer, security, documentation, release and production agents, persisted review loops, strict agent permissions and automated DevOps gates. Ships in public on GitHub with TypeScript, React, Node.js and Cloudflare Workers; currently focused on the Israeli market as an early-stage product.',
  },
  {
    id: 'cardo',
    period: 'Oct 2025 – Jul 2026',
    title: 'Software Engineering Manager',
    company: 'Cardo Systems',
    companyUrl: 'https://www.cardosystems.com',
    body: 'Managed multidisciplinary teams of 20 engineers across software development, QA and project management. Led an AI-driven engineering transformation — agentic development workflows, custom AI agents, reusable skills and context-aware rules — to accelerate development and improve productivity, while owning engineering strategy, architecture, end-to-end delivery and release management. Established engineering best practices across AI-assisted development, DevOps and automation.',
  },
  {
    id: 'velocity',
    period: 'Mar 2021 – Sep 2025',
    title: 'Head of Client-Side Engineering',
    company: 'Velocity Career Labs',
    companyUrl: 'https://velocitycareerlabs.com',
    body: 'Led a multidisciplinary team of 5 engineers across mobile, frontend and backend while staying hands-on on the architecture and development of cross-platform SDKs and production-grade systems using Kotlin Multiplatform, Android, iOS, React Native and Node.js — all SDKs were submitted for inclusion in the Linux Foundation Decentralized Trust (LFDT) — serving hundreds of thousands of users. Drove AI adoption across the software development lifecycle — integrating AI-assisted development, code reviews, testing, DevOps practices and automation — established Clean Architecture, SOLID and TDD practices, and delivered the Velocity Career Wallet (iOS and Android), a decentralized identity wallet; VerifyMyCreds.com, a credential verification web portal; and the Velocity Network Registrar, an onboarding and organization registry.',
  },
  {
    id: 'redspace',
    period: 'Sep 2019 – Dec 2020',
    title: 'Lead Software Engineer',
    company: 'REDspace',
    companyUrl: 'https://www.redspace.com',
    body: 'Led engineering efforts in developing high-performance video playback SDKs for major entertainment brands including MTV, VH1, Comedy Central and Paramount. Designed scalable, modular software architectures supporting DRM, offline caching, adaptive streaming and analytics. Led architectural improvements and modernization of legacy codebases with Clean Architecture and SOLID principles to improve software quality and reduce critical crash rates. Delivered reusable SDK solutions powering production applications with millions of active users.',
  },
  {
    id: 'artimedia',
    period: 'May 2016 – Aug 2019',
    title: 'Software Team Lead | Ad Infrastructure',
    company: 'Artimedia',
    body: 'Led a multidisciplinary team of 2 engineers, combining team leadership with hands-on architecture, technical design and development of B2B advertising infrastructure across Android, iOS, tvOS, Fire TV and web. Led development of scalable video advertising technologies including Dynamic Ad Insertion (DAI), VAST/VPAID integrations, ad tracking and playback optimization. Delivered reusable SDK products integrated into leading Israeli media platforms: Mako, Walla, Arutz 12+, Reshet 13, HOT Play, NEXT TV, Globes and Israel Hayom.',
  },
];

export const EARLIER_ROLES: readonly Role[] = [
  {
    id: 'exent',
    period: 'Mar 2015 – Nov 2015',
    title: 'Tech Lead (Consultant)',
    company: 'Exent',
    body: 'Led technical design and delivery of customized Android storefronts and content distribution platforms for OEM partners in the Chinese market, translating partner requirements into scalable, localized solutions. Designed and implemented core components for in-app purchases, application updates, billing integrations and dynamic content rendering.',
  },
  {
    id: 'pelephone',
    period: 'Jan 2011 – Apr 2016',
    title: 'Tech Lead',
    company: 'Pelephone Ltd',
    companyUrl: 'https://www.pelephone.co.il',
    body: 'Led architecture and engineering delivery of flagship consumer applications across Android and iOS serving millions of active users, including Musix (Android, iOS), My Pelephone (Android, iOS), Fun Dial (Android, iOS) and Pelephone Launcher (Android). Designed and developed a custom audio streaming engine with adaptive bitrate, buffering optimization and offline caching. Introduced modular software architecture and reusable components, accelerating feature development and enabling product customization across business units; collaborated with product and marketing stakeholders to translate business requirements into technical solutions and deliver customer-focused features.',
  },
  {
    id: 'zedmobile',
    period: 'Sep 2007 – Dec 2010',
    title: 'Software Developer',
    company: 'ZedMobile',
    body: 'Developed and optimized BREW mobile applications using C++ and developed and maintained backend services using C# and ASP.NET.',
  },
];
