'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const CurtainReadyContext = createContext(true);

export function CurtainReady({ children }) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const curtain = document.querySelector('[data-pixel-curtain]');
        if (!curtain) {
            setReady(true);
            return;
        }

        function finish(event) {
            if (event.target === curtain) setReady(true);
        }

        curtain.addEventListener('animationend', finish);
        curtain.addEventListener('animationcancel', finish);
        const style = getComputedStyle(curtain);
        if (style.visibility === 'hidden' || style.display === 'none' || style.animationName === 'none') {
            setReady(true);
        }

        return () => {
            curtain.removeEventListener('animationend', finish);
            curtain.removeEventListener('animationcancel', finish);
        };
    }, []);

    return <CurtainReadyContext.Provider value={ready}>{children}</CurtainReadyContext.Provider>;
}

export function useCurtainReady() {
    return useContext(CurtainReadyContext);
}
