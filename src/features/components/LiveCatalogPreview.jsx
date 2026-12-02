'use client';

import { useEffect, useRef, useState } from 'react';
import { ComponentDemo } from './LibraryShowcase';
import ComponentCardPreview from './ComponentCardPreview';

const compactPreviewScale = {
    'profile-switcher': 0.85,
    'project-card': 0.27,
    'timeline-dropdown': 0.5,
    'hover-button': 0.62,
};

export default function LiveCatalogPreview({ slug, title, poster }) {
    const ref = useRef(null);
    const [ready, setReady] = useState(false);
    const [replay, setReplay] = useState(0);
    const isCurtain = slug === 'pixel-curtain';

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setReady(true);
            observer.disconnect();
        }, { rootMargin: '150px' });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} role="group" aria-label={`${title} live preview`} className={`relative h-[146px] min-w-0 bg-white text-foreground dark:bg-[#101014] ${isCurtain ? '' : 'pointer-coarse:h-auto pointer-coarse:min-h-[146px]'}`}>
            {isCurtain ? (
                <>
                    <ComponentCardPreview key={replay} slug={slug} poster={poster} />
                    <button type="button" aria-label="Replay curtain" onClick={() => setReplay((count) => count + 1)} className="absolute inset-0 z-10 cursor-pointer focus-visible:-outline-offset-4" />
                </>
            ) : (
                <div className="h-full overflow-auto p-2 pointer-coarse:h-auto pointer-coarse:overflow-clip">
                    {ready && (
                        <div style={{ zoom: compactPreviewScale[slug] ?? 1 }}>
                            <ComponentDemo slug={slug} compact />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
