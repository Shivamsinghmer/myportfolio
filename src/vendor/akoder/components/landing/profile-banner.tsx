"use client";

import { Caveat } from "next/font/google";

import { socialLinks } from '@/data/social-links';
import Logo from "../../../../components/ui/Logo";
import PortfolioProfileSwitcher from "../../../../components/ui/PortfolioProfileSwitcher";
import { profileBannerConfig } from "../../config/profile-banner";
import { HeroFluidDither } from "./hero-fluid-dither";

const caveat = Caveat({ subsets: ["latin"], weight: "400", preload: false });

export function ProfileBanner({ entranceReady = true }: { entranceReady?: boolean }) {
  return (
    <div className="profile-banner-banner">
      <div
        className="profile-banner-wave-stage"
        role="img"
        aria-label={profileBannerConfig.label}
      >
        <HeroFluidDither className="profile-banner-wave-canvas" entranceReady={entranceReady} />
      </div>
      <Logo className="profile-banner-banner-logo" />
      <div className="profile-banner-profile-row">
        <PortfolioProfileSwitcher profileAlt={profileBannerConfig.profileLabel} />
        <a className={`profile-banner-hire ${caveat.className}`} href={socialLinks.email}>
          <span className="profile-banner-hire-label">HIRE ME</span>
          <span className="profile-banner-hire-arrow" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
