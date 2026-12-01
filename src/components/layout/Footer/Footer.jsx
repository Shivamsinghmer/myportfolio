'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Volume2, VolumeX } from 'lucide-react';
import { FooterScene } from '../../../vendor/akoder/components/landing/footer-scene';
import { PixelDissolve } from '../../../vendor/akoder/components/ui/pixel-dissolve';
import { Checkbox } from '../../ui/sensory-ui/checkbox';
import { playPortfolioSound, setSoundEnabled, soundEnabled, subscribeSoundEnabled } from '../../../lib/portfolio-sound';

export default function Footer() {
    const [sound, setSound] = useState(false);
    useEffect(() => {
        setSound(soundEnabled());
        return subscribeSoundEnabled(setSound);
    }, []);

    function toggleSound(checked) {
        const enabled = checked === true;
        setSoundEnabled(enabled);
        if (enabled) playPortfolioSound('theme');
    }

    return (
        <div id="footer">
            <FooterScene>
                <Link href="/#contact" className="akoder-footer-control">Say hello <span aria-hidden="true">↗</span></Link>
            </FooterScene>
            <div className="akoder-footer-tools">
                <label htmlFor="footer-sound-effects" className="inline-flex cursor-pointer items-center gap-1.5">
                    <Checkbox id="footer-sound-effects" checked={sound} sound={false} onCheckedChange={toggleSound} />
                    {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
                    Sound {sound ? 'on' : 'off'}
                </label>
            </div>
            <div className="pointer-events-none fixed bottom-0 inset-x-0 z-20 mx-auto max-w-[var(--frame-max-w)]">
                <PixelDissolve />
            </div>
        </div>
    );
}
