"use client";

import { Caveat } from "next/font/google";
import TimeOfDayBanner from "../../../kshv/time-of-day-banner";

import { socialLinks } from '@/data/social-links';
import Logo from "../../../../components/ui/Logo";
import PortfolioProfileSwitcher from "../../../../components/ui/PortfolioProfileSwitcher";
import { profileBannerConfig } from "../../config/profile-banner";

const caveat = Caveat({ subsets: ["latin"], weight: "400", preload: false });

export function ProfileBanner({ entranceReady = true }: { entranceReady?: boolean }) {
  return (
    <div className="profile-banner-banner">
      <Logo className="profile-banner-banner-logo" />
      <TimeOfDayBanner entranceReady={entranceReady}>
        <PortfolioProfileSwitcher profileAlt={profileBannerConfig.profileLabel} />
        <a className={`profile-banner-hire ${caveat.className}`} href={socialLinks.email}>
          <span className="profile-banner-hire-label">HIRE ME</span>
          <span className="profile-banner-hire-arrow" aria-hidden="true" />
        </a>
      </TimeOfDayBanner>
    </div>
  );
}
