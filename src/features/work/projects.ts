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
      'Flagship consumer apps serving millions of active users: Musix (Android, iOS), My Pelephone (Android, iOS), Fun Dial (Android, iOS) and Pelephone Launcher (Android). Built a custom audio streaming engine with adaptive bitrate, buffering optimization and offline caching.',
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
