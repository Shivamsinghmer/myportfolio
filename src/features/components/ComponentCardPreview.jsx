'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Volume2, Zap } from 'lucide-react';
import PixelCurtain from '@/components/ui/pixel-curtain/PixelCurtain';
import ComponentPoster from './ComponentPoster';

export default function ComponentCardPreview({ slug, poster }) {
    const preview = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [profileState, setProfileState] = useState(0);

    useEffect(() => {
        const element = preview.current;
        if (!element || !['pixel-curtain', 'profile-switcher'].includes(slug)) return;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (motion.matches) return;
        let timer;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting || motion.matches) return;
            observer.disconnect();
            if (slug === 'pixel-curtain') setPlaying(true);
            else timer = window.setTimeout(() => setProfileState(1), 800);
        }, { threshold: 0.5 });

        observer.observe(element);
        return () => {
            observer.disconnect();
            window.clearTimeout(timer);
        };
    }, [slug]);

    return (
        <div
            ref={preview}
            className="component-library-card-preview"
            data-preview={slug}
            onAnimationEnd={(event) => {
                if (event.animationName === 'pc-clear') setPlaying(false);
            }}
        >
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
                <ComponentPoster slug={slug} poster={poster} />
            )}
            {playing && slug === 'pixel-curtain' && (
                <PixelCurtain
                    contained
                    className="component-library-card-curtain"
                    duration={850}
                    trailDuration={300}
                />
            )}
        </div>
    );
}
