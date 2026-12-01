'use client';

import { Window } from '@/components/ui/stageshow/window';
import PortfolioProfileSwitcher from '@/components/ui/PortfolioProfileSwitcher';
import ComponentPlayground from './ComponentPlayground';

export default function ProfileSwitcherPreview({ sources }) {
    return (
        <ComponentPlayground sources={sources}>
            <Window url="shivammer.me" urlShape="pill" lights="grey" className="component-library-window component-detail-demo-window">
                <div className="component-detail-viewport profile-switcher-preview-stage">
                    <PortfolioProfileSwitcher profileAlt="Portrait of Shivam" className="profile-switcher-demo" />
                </div>
            </Window>
        </ComponentPlayground>
    );
}
