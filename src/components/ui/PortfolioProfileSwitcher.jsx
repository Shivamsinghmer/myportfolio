'use client';

import { useSyncExternalStore } from 'react';
import ProfileSwitcher from './profile-switcher/ProfileSwitcher';
import { playPortfolioSound, preparePortfolioSound, setSoundEnabled, soundEnabled, subscribeSoundEnabled } from '@/lib/portfolio-sound';

const portraits = [
    { src: '/pfp1.webp', message: 'Wake me up…' },
    { src: '/pfp2.webp', message: 'Back to sleep?' },
];

const subscribe = (notify) => subscribeSoundEnabled(() => notify());
const getServerSoundEnabled = () => false;
const play = () => playPortfolioSound('avatar');
const prepare = () => preparePortfolioSound('avatar');

function setEnabled(enabled) {
    setSoundEnabled(enabled);
    if (enabled) void playPortfolioSound('theme');
}

export default function PortfolioProfileSwitcher(props) {
    const enabled = useSyncExternalStore(subscribe, soundEnabled, getServerSoundEnabled);

    return <ProfileSwitcher {...props} portraits={portraits} soundControls={{ enabled, setEnabled, play, prepare }} />;
}
