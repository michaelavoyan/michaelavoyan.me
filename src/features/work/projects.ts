import {SITE} from '../../shared/site';

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

export interface Project {
  readonly id: string;
  readonly title: string;
  readonly meta: string;
  readonly href: string;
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
      'An AI job-search sidekick: add your CV and it plans the search, finds companies worth watching, scores open roles with reasons, and learns from what you apply to or skip — privately, with no account and no server-side profile.',
    stack: 'TypeScript, React, Node.js, Cloudflare Workers, AI pipeline',
    links: [
      {label: 'Visit jobjade.com', href: SITE.links.jobjade},
      {label: 'Source on GitHub', href: SITE.links.jobjadeSource},
    ],
  },
  {
    id: 'vcl-wallet-sdks',
    title: 'VCL Wallet SDKs',
    meta: 'Open source',
    href: 'https://github.com/velocitycareerlabs/WalletSdkKmp',
    summary:
      'The SDK layer behind a verifiable-credential wallet: a shared Kotlin Multiplatform core with native Android and iOS surfaces, plus React Native bindings for product teams that could not adopt native SDKs directly.',
    stack: 'Kotlin Multiplatform, Android, iOS, React Native',
    links: [
      {
        label: 'View on GitHub',
        href: 'https://github.com/velocitycareerlabs/WalletSdkKmp',
      },
    ],
  },
  {
    id: 'pelephone-apps',
    title: 'Pelephone Applications',
    meta: 'Consumer apps',
    href: 'https://play.google.com/store/apps/details?id=il.co.pelephone.musix.UI&hl=en',
    summary:
      'Flagship consumer apps serving millions of active users: Musix (Android, iOS), My Pelephone (Android, iOS), Fun Dial (Android, iOS) and Pelephone Launcher (Android). Built a custom audio streaming engine with adaptive bitrate, buffering optimization and offline caching.',
    stack: 'Android, iOS, audio streaming',
    links: [
      {
        label: 'Musix on Google Play',
        href: 'https://play.google.com/store/apps/details?id=il.co.pelephone.musix.UI&hl=en',
      },
      {
        label: 'Musix on App Store',
        href: 'https://itunes.apple.com/il/app/musix/id353765128?mt=8',
      },
    ],
  },
  {
    id: 'appspot',
    title: 'AppSpot',
    meta: 'Google Play',
    href: 'https://play.google.com/store/apps/details?id=com.ma.appspot',
    summary:
      'An Android app manager and launcher: shows every installed app with fast search and one-tap launch, rates each app Safe, Low, Medium or High risk from its permission combinations, and includes APK extraction, sharing and post-uninstall cleanup.',
    stack: 'Android',
    links: [
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.ma.appspot',
      },
    ],
  },
];
