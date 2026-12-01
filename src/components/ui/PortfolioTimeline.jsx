'use client';

import { useCurtainReady } from '../layout/CurtainReady';
import { useSensoryUI } from './sensory-ui/config/provider';
import TimelineAccordion from './TimelineAccordion';

export default function PortfolioTimeline({ entries }) {
    const entranceReady = useCurtainReady();
    const { playSound } = useSensoryUI();

    return <TimelineAccordion entries={entries} entranceReady={entranceReady} onToggle={(open) => void playSound(open ? 'overlay.expand' : 'overlay.collapse')} />;
}
