import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {PROJECTS} from './projects';
import {Work} from './Work';

describe('Work', () => {
  it('renders every project with its summary and links', () => {
    render(<Work />);

    expect(screen.getByRole('heading', {level: 2, name: 'Selected work'})).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(PROJECTS.length);

    for (const project of PROJECTS) {
      expect(screen.getByRole('heading', {level: 3, name: project.title})).toBeInTheDocument();
      expect(screen.getByText(project.summary)).toBeInTheDocument();
    }
  });

  it('opens project links in a new tab safely', () => {
    render(<Work />);

    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(screen.getByRole('link', {name: 'Visit jobjade.com'})).toHaveAttribute(
      'href',
      'https://jobjade.com',
    );
    expect(screen.getByRole('link', {name: 'Google Play'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.ma.appspot',
    );
    expect(screen.getByRole('link', {name: 'Kotlin Multiplatform SDK'})).toHaveAttribute(
      'href',
      'https://github.com/velocitycareerlabs/WalletSdkKmp',
    );
    expect(screen.getByRole('link', {name: 'Android SDK'})).toHaveAttribute(
      'href',
      'https://github.com/velocitycareerlabs/WalletAndroid',
    );
    expect(screen.getByRole('link', {name: 'iOS SDK'})).toHaveAttribute(
      'href',
      'https://github.com/velocitycareerlabs/WalletIOS',
    );
    expect(screen.getByRole('link', {name: 'React.js'})).toHaveAttribute(
      'href',
      'https://github.com/velocitycareerlabs/vcl-react-native',
    );
    expect(screen.getByRole('link', {name: 'Node.js SDK'})).toHaveAttribute(
      'href',
      'https://github.com/LFDT-Verii/core/tree/main/packages/vnf-wallet-sdk-nodejs',
    );
    expect(screen.getByRole('link', {name: 'Velocity Career Wallet iOS'})).toHaveAttribute(
      'href',
      'https://apps.apple.com/us/app/velocity-career-wallet/id1587589679',
    );
    expect(screen.getByRole('link', {name: 'Velocity Career Wallet Android'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=io.velocitycareerlabs.holderapp',
    );
    expect(screen.getByRole('link', {name: 'VerifyMyCreds.com'})).toHaveAttribute(
      'href',
      'http://verifymycreds.com',
    );
    expect(screen.getByRole('link', {name: 'Velocity Network Registrar'})).toHaveAttribute(
      'href',
      'https://registrarapp.velocitynetwork.foundation/',
    );
    expect(screen.getByRole('link', {name: 'Musix Android'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=il.co.pelephone.musix.UI&hl=en',
    );
    expect(screen.getByRole('link', {name: 'Musix iOS'})).toHaveAttribute(
      'href',
      'https://itunes.apple.com/il/app/musix/id353765128?mt=8',
    );
    expect(screen.getByRole('link', {name: 'My Pelephone Android'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.pelephone_mobile&hl=en',
    );
    expect(screen.getByRole('link', {name: 'My Pelephone iOS'})).toHaveAttribute(
      'href',
      'https://itunes.apple.com/il/app/pl-pwn-sly/id465620580?mt=8',
    );
    expect(screen.getByRole('link', {name: 'Fun Dial Android'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.ewavemobile.songwaiting&hl=en',
    );
    expect(screen.getByRole('link', {name: 'Fun Dial iOS'})).toHaveAttribute(
      'href',
      'https://itunes.apple.com/il/app/%D7%A9%D7%99%D7%A8-%D7%91%D7%94%D7%9E%D7%AA%D7%A0%D7%94/id625979114?mt=8',
    );
    expect(screen.getByRole('link', {name: 'Pelephone Launcher Android'})).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.pelephone.launcher&hl=en',
    );
  });

  it('lists selected work in CV order with linked and plain titles', () => {
    render(<Work />);
    const titles = screen
      .getAllByRole('heading', {level: 3})
      .map((heading) => heading.textContent.trim());
    expect(titles).toEqual([
      'JobJade',
      'VCL Infrastructure',
      'Pelephone Applications',
      'AppSpot',
      'REDspace Video Playback SDKs',
      'Artimedia Ad Infrastructure',
      'Exent Android Storefronts',
      'ZedMobile BREW Applications',
    ]);
    expect(screen.queryByText('ImageLoader')).not.toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'JobJade'})).toBeInTheDocument();
    expect(
      screen.queryByRole('link', {name: 'REDspace Video Playback SDKs'}),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', {name: 'ZedMobile BREW Applications'}),
    ).not.toBeInTheDocument();
  });
});
