'use client';

import { useEffect, useRef, useState } from 'react';
import PixelCurtain from '@/components/ui/pixel-curtain/PixelCurtain';

export default function ComponentCardPreview({ slug, poster }) {
    const preview = useRef(null);
    const [isNearViewport, setIsNearViewport] = useState(false);
    const [play, setPlay] = useState(0);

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

    return (
        <div ref={preview} className="component-library-card-preview" data-preview={slug}>
            <span>{poster}</span>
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
