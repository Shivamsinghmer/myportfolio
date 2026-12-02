'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { GitHubActivityFallback } from '../github/GitHubActivityFrame';

const sections = {
    stack: {
        Component: dynamic(() => import('./TechStack'), { ssr: false }),
        minHeight: '18rem',
    },
    activity: {
        Component: dynamic(() => import('../github/GitHubSection'), { ssr: false, loading: GitHubActivityFallback }),
        Fallback: GitHubActivityFallback,
        minHeight: '24rem',
    },
};

export default function DeferredHomeSection({ id }) {
    const { Component, Fallback, minHeight } = sections[id];
    const container = useRef(null);
    const [nearViewport, setNearViewport] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setNearViewport(true);
            observer.disconnect();
        }, { rootMargin: '600px 0px' });
        observer.observe(container.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="frame-panel" id={id} ref={container} style={{ minHeight }}>
            {nearViewport ? <Component /> : Fallback && <Fallback />}
        </div>
    );
}
