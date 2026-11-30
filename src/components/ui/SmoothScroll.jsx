'use client';

import { useEffect } from 'react';
import 'lenis/dist/lenis.css';

let scroller;

export function scrollToSection(element = null) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (scroller) {
        scroller.scrollTo(element ?? 0, { immediate: reduceMotion });
    } else if (element) {
        element.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
    } else {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
    }
}

export default function SmoothScroll() {
    useEffect(() => {
        const useLenis = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
        let disposed = false;

        const updateScroller = async () => {
            if (useLenis.matches && !scroller) {
                const { default: Lenis } = await import('lenis').catch(() => ({}));
                if (!Lenis || disposed || !useLenis.matches || scroller) return;
                scroller = new Lenis({
                    autoRaf: true,
                    duration: 0.85,
                    easing: (progress) => 1 - Math.pow(1 - progress, 3),
                    touchMultiplier: 2,
                });
            } else if (!useLenis.matches && scroller) {
                scroller.destroy();
                scroller = undefined;
            }
        };

        updateScroller();
        useLenis.addEventListener('change', updateScroller);
        return () => {
            disposed = true;
            useLenis.removeEventListener('change', updateScroller);
            scroller?.destroy();
            scroller = undefined;
        };
    }, []);

    return null;
}
