'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Volume2, Zap } from 'lucide-react';
import PixelCurtain from '@/components/ui/pixel-curtain/PixelCurtain';

export default function ComponentCardPreview({ slug, poster }) {
    const preview = useRef(null);
    const [isNearViewport, setIsNearViewport] = useState(false);
    const [play, setPlay] = useState(0);
    const [profileState, setProfileState] = useState(0);

    useEffect(() => {
        const element = preview.current;
        if (!element) return;

        const observer = new IntersectionObserver(([entry]) => {
            setIsNearViewport(entry.isIntersecting);
        }, { rootMargin: '120px' });

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isNearViewport || slug !== 'pixel-curtain') return;

        const interval = window.setInterval(() => {
            setPlay((current) => current + 1);
        }, 5000);

        return () => window.clearInterval(interval);
    }, [isNearViewport, slug]);

    useEffect(() => {
        if (!isNearViewport || slug !== 'profile-switcher') return;

        const interval = window.setInterval(() => {
            setProfileState((current) => (current + 1) % 2);
        }, 5000);

        return () => window.clearInterval(interval);
    }, [isNearViewport, slug]);

    return (
        <div ref={preview} className="component-library-card-preview" data-preview={slug}>
            {slug === 'profile-switcher' ? (
                <div className="flex items-center gap-3" aria-hidden="true">
                    <div className="component-library-profile-portrait">
                        {['/pfp1.webp', '/pfp2.webp'].map((src, index) => (
                            <Image
                                key={src}
                                src={src}
                                alt=""
                                fill
                                sizes="58px"
                                className="component-library-profile-portrait-image"
                                data-active={index === profileState}
                            />
                        ))}
                    </div>
                    <div className="flex flex-col items-start gap-2">
                        <span key={profileState} className="component-library-profile-message">
                            {profileState === 0 ? poster : 'Back to sleep?'}
                        </span>
                        <div className="flex gap-2 text-white/85">
                            <span className="grid size-7 place-items-center rounded-full border border-white/20 bg-black/30"><Zap size={13} /></span>
                            <span className="grid size-7 place-items-center rounded-full border border-sky-300/60 bg-black/30 text-sky-300"><Volume2 size={13} /></span>
                        </div>
                    </div>
                </div>
            ) : (
                <span>{poster}</span>
            )}
            {isNearViewport && slug === 'pixel-curtain' && (
                <PixelCurtain
                    key={play}
                    contained
                    className="component-library-card-curtain"
                    duration={850}
                    trailDuration={300}
                />
            )}
        </div>
    );
}
