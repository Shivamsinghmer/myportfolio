'use client';

import { useSyncExternalStore } from 'react';
import { ThemeProvider } from '../context/ThemeContext';
import { SensoryUIProvider } from '../components/ui/sensory-ui/config/provider';
import { soundEnabled, subscribeSoundEnabled } from '../lib/portfolio-sound';

export function Providers({ children }) {
    const sound = useSyncExternalStore(subscribeSoundEnabled, soundEnabled, () => false);
    return (
        <SensoryUIProvider config={{ enabled: sound, theme: 'minimal', volume: 0.45, categories: { hero: true }, reducedMotion: 'force-on' }}>
            <ThemeProvider>{children}</ThemeProvider>
        </SensoryUIProvider>
    );
}
