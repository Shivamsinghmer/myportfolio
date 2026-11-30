'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Volume2, VolumeX } from 'lucide-react';
import { FooterScene } from '../../akoder/components/landing/footer-scene';
import { PixelDissolve } from '../../akoder/components/ui/pixel-dissolve';
import { playPortfolioSound, setSoundEnabled, soundEnabled, subscribeSoundEnabled } from '../../../lib/portfolio-sound';

export default function Footer() {
    const [sound, setSound] = useState(false);
    useEffect(() => {
        setSound(soundEnabled());
        return subscribeSoundEnabled(setSound);
    }, []);

    function toggleSound() {
        setSoundEnabled(!sound);
        const enabled = soundEnabled();
        setSound(enabled);
        if (enabled) playPortfolioSound('theme');
    }

    return (
        <div id="footer">
            <FooterScene>
                <Link href="/#contact" className="akoder-footer-control">Say hello <span aria-hidden="true">↗</span></Link>
            </FooterScene>
            <div className="akoder-footer-tools">
                <button type="button" className="inline-flex items-center gap-1.5" aria-label="Sound effects" aria-pressed={sound} onClick={toggleSound}>
                    {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
                    Sound {sound ? 'on' : 'off'}
                </button>
            </div>
            <div className="pointer-events-none fixed bottom-0 inset-x-0 z-20 mx-auto max-w-[var(--frame-max-w)]">
                <PixelDissolve />
            </div>
        </div>
    );
}
