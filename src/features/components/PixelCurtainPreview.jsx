'use client';

import { useState } from 'react';
import PixelCurtain from '@/components/ui/pixel-curtain/PixelCurtain';
import { Window } from '@/components/ui/stageshow/window';
import ComponentPlayground from './ComponentPlayground';
import shared from './components.module.css';
import styles from './component-detail.module.css';

export default function PixelCurtainPreview({ sources }) {
    const [play, setPlay] = useState(0);

    return (
        <ComponentPlayground sources={sources} onReplay={() => setPlay((current) => current + 1)}>
            <Window url="shivammer.me" urlShape="pill" lights="grey" className={`${shared.window} ${styles.demoWindow}`}>
                <div className={styles.viewport}>
                    <div className={styles.previewContent}>
                        <span>Welcome in.</span>
                    </div>
                    {play > 0 && <PixelCurtain key={play} contained />}
                </div>
            </Window>
        </ComponentPlayground>
    );
}
