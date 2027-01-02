import {SITE} from '../../shared/site';

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

export interface Project {
  readonly id: string;
  readonly title: string;
  readonly meta: string;
  readonly href?: string;
  readonly summary: string;
  readonly stack?: string;
  readonly links: readonly ProjectLink[];
}

export const PROJECTS: readonly Project[] = [
  {
    id: 'jobjade',
    title: 'JobJade',
    meta: 'Live product · 2026',
    href: SITE.links.jobjade,
    summary:
      'Founded and built a publicly available, local-first AI job-search product that turns a CV into a planned search and an explainable, ranked shortlist while storing candidate data in the browser. Designed the end-to-end AI pipeline: profile extraction, search planning, company discovery across public job APIs, enrichment, LLM scoring with rationales and feedback-driven ranking. Built the privacy-first architecture: no account, no server-side profile, no tracking cookies; browser-local storage (SQLite/OPFS + IndexedDB) and a Cloudflare Worker that keeps provider keys out of the client. Established an agentic engineering workflow with custom architect/code-reviewer, security, documentation, release and production agents; persisted review loops, strict agent permissions and automated DevOps gates. Ships in public on GitHub with TypeScript, React, Node.js and Cloudflare Workers; focused on the Israeli market as an early-stage product.',
    stack: 'TypeScript, React, Node.js, Cloudflare Workers, SQLite/OPFS, multi-agent workflows',
    links: [
      {label: 'Visit jobjade.com', href: SITE.links.jobjade},
      {label: 'Source on GitHub', href: SITE.links.jobjadeSource},
      {
        label: 'Agentic workflow',
        href: 'https://github.com/michaelavoyan/JobJade/blob/main/docs/AGENTIC_FLOW.md',
      },
    ],
  },
  {
    id: 'vcl-infrastructure',
    title: 'VCL Infrastructure',
    meta: 'Open source',
    href: 'https://github.com/velocitycareerlabs/WalletSdkKmp',
    summary:
      'The SDK layer behind a verifiable-credential wallet: a shared Kotlin Multiplatform core with native Android and iOS surfaces, plus React Native and Node.js bindings for product teams that could not adopt native SDKs directly. All SDKs were submitted for inclusion in the Linux Foundation Decentralized Trust (LFDT); the Node.js SDK is open source under LFDT. Delivered products: Velocity Career Wallet (iOS & Android), a decentralized identity wallet; VerifyMyCreds.com, a credential verification web portal; and the Velocity Network Registrar, an onboarding and organization registry.',
    stack: 'Kotlin Multiplatform, Android, iOS, React.js, Node.js, Fastify, LFDT',
    links: [
      {
        label: 'Kotlin Multiplatform SDK',
        href: 'https://github.com/velocitycareerlabs/WalletSdkKmp',
      },
      {
        label: 'Android SDK',
        href: 'https://github.com/velocitycareerlabs/WalletAndroid',
      },
      {
        label: 'iOS SDK',
        href: 'https://github.com/velocitycareerlabs/WalletIOS',
      },
      {
        label: 'React.js',
        href: 'https://github.com/velocitycareerlabs/vcl-react-native',
      },
      {
        label: 'Node.js SDK',
        href: 'https://github.com/LFDT-Verii/core/tree/main/packages/vnf-wallet-sdk-nodejs',
      },
      {
        label: 'Velocity Career Wallet iOS',
        href: 'https://apps.apple.com/us/app/velocity-career-wallet/id1587589679',
      },
      {
        label: 'Velocity Career Wallet Android',
        href: 'https://play.google.com/store/apps/details?id=io.velocitycareerlabs.holderapp',
      },
      {label: 'VerifyMyCreds.com', href: 'http://verifymycreds.com'},
      {
        label: 'Velocity Network Registrar',
        href: 'https://registrarapp.velocitynetwork.foundation/',
      },
    ],
  },
  {
    id: 'pelephone-apps',
    title: 'Pelephone Applications',
    meta: 'Consumer apps',
    href: 'https://play.google.com/store/apps/details?id=il.co.pelephone.musix.UI&hl=en',
    summary:
      'Led architecture and engineering delivery of flagship consumer applications across Android and iOS, serving millions of active users: Musix (Android, iOS), My Pelephone (Android, iOS), Fun Dial (Android, iOS) and Pelephone Launcher (Android). Designed and developed a custom audio streaming engine with adaptive bitrate, buffering optimization and offline caching. Introduced modular software architecture and reusable components, accelerating feature development and enabling product customization across business units; collaborated with product and marketing stakeholders to translate business requirements into technical solutions and deliver customer-focused features.',
    stack: 'Android, iOS, audio streaming',
    links: [
      {
        label: 'Musix Android',
        href: 'https://play.google.com/store/apps/details?id=il.co.pelephone.musix.UI&hl=en',
      },
      {
        label: 'Musix iOS',
        href: 'https://itunes.apple.com/il/app/musix/id353765128?mt=8',
      },
      {
        label: 'My Pelephone Android',
        href: 'https://play.google.com/store/apps/details?id=com.pelephone_mobile&hl=en',
      },
      {
        label: 'My Pelephone iOS',
        href: 'https://itunes.apple.com/il/app/pl-pwn-sly/id465620580?mt=8',
      },
      {
        label: 'Fun Dial Android',
        href: 'https://play.google.com/store/apps/details?id=com.ewavemobile.songwaiting&hl=en',
      },
      {
        label: 'Fun Dial iOS',
        href: 'https://itunes.apple.com/il/app/%D7%A9%D7%99%D7%A8-%D7%91%D7%94%D7%9E%D7%AA%D7%A0%D7%94/id625979114?mt=8',
      },
      {
        label: 'Pelephone Launcher Android',
        href: 'https://play.google.com/store/apps/details?id=com.pelephone.launcher&hl=en',
      },
    ],
  },
  {
    id: 'appspot',
    title: 'AppSpot',
    meta: 'Google Play',
    href: 'https://play.google.com/store/apps/details?id=com.ma.appspot',
    summary:
      'Shows every installed app with fast search and one-tap launch, and scores each app Safe, Low, Medium or High risk from its permission combinations. Includes APK extraction and sharing, multi-select uninstall, root uninstall of preloaded apps and post-uninstall cleanup.',
    stack: 'Android, Google Play',
    links: [
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.ma.appspot',
      },
    ],
  },
  {
    id: 'redspace-video-sdks',
    title: 'REDspace Video Playback SDKs',
    meta: 'Video SDKs',
    summary:
      'Led engineering efforts in developing high-performance video playback SDKs for major entertainment brands including MTV, VH1, Comedy Central and Paramount. Designed scalable, modular software architectures supporting DRM, offline caching, adaptive streaming and analytics. Led architectural improvements and modernization of legacy codebases with Clean Architecture and SOLID principles, improving software quality and reducing critical crash rates. Delivered reusable SDK solutions powering production applications with millions of active users.',
    stack: 'Video SDKs, DRM, adaptive streaming, offline caching, analytics',
    links: [],
  },
  {
    id: 'artimedia-ad-infrastructure',
    title: 'Artimedia Ad Infrastructure',
    meta: 'Ad infrastructure',
    summary:
      'Led a multidisciplinary team of 2 engineers, combining team leadership with hands-on architecture, technical design and development of B2B advertising infrastructure across Android, iOS, tvOS, Fire TV and web. Led development of scalable video advertising technologies including Dynamic Ad Insertion (DAI), VAST/VPAID integrations, ad tracking and playback optimization. Delivered reusable SDK products integrated into leading Israeli media platforms: Mako, Walla, Arutz 12+, Reshet 13, HOT Play, NEXT TV, Globes and Israel Hayom.',
    stack: 'Android, iOS, tvOS, Fire TV, web, DAI, VAST/VPAID',
    links: [],
  },
  {
    id: 'exent-android-storefronts',
    title: 'Exent Android Storefronts',
    meta: 'Android storefronts',
    summary:
      'Led technical design and delivery of customized Android storefronts and content distribution platforms for OEM partners in the Chinese market, translating partner requirements into scalable, localized solutions. Designed and implemented core components for in-app purchases, application updates, billing integrations and dynamic content rendering.',
    stack: 'Android, OEM storefronts, billing, content distribution',
    links: [],
  },
  {
    id: 'zedmobile-brew-apps',
    title: 'ZedMobile BREW Applications',
    meta: 'BREW apps',
    summary:
      'Developed and optimized BREW mobile applications using C++ and developed and maintained backend services using C# and ASP.NET.',
    stack: 'BREW, C++, C#, ASP.NET',
    links: [],
  },
];
