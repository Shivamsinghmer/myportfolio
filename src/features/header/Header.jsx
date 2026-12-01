'use client';

import { Hero } from '../../vendor/akoder/components/landing/hero';
import { ProfileBanner } from '../../vendor/akoder/components/landing/profile-banner';
import { TooltipProvider } from '../../vendor/akoder/components/ui/tooltip';
import { useCurtainReady } from '../../components/layout/CurtainReady';

export default function Header() {
    const ready = useCurtainReady();
    return (
        <div id="hero" className="akoder-hero" data-entrance-ready={ready}>
            <noscript><style>{'#hero .no-js-visible { animation: none !important; }'}</style></noscript>
            <ProfileBanner entranceReady={ready} />
            <TooltipProvider>
                <Hero entranceReady={ready} />
            </TooltipProvider>
        </div>
    );
}
