'use client';

import { useState } from 'react';
import PixelCurtain from '@/components/ui/pixel-curtain/PixelCurtain';
import { Window } from '@/components/ui/stageshow/window';
import { BubbleSlider } from '@/components/motion/range-slider-bubble';
import { useSensoryUI } from '@/components/ui/sensory-ui/config/provider';
import { SoundProvider } from '@/lib/sound';
import ComponentPlayground from './ComponentPlayground';

export default function PixelCurtainPreview({ sources }) {
    const [play, setPlay] = useState(0);
    const [speed, setSpeed] = useState(1);
    const [duration, setDuration] = useState(920);
    const [pixelSize, setPixelSize] = useState(2);
    const [trailDuration, setTrailDuration] = useState(400);
    const { enabled: soundEnabled } = useSensoryUI();

    return (
        <ComponentPlayground sources={sources} onReplay={() => setPlay((current) => current + 1)}>
            <Window url="shivammer.me" urlShape="pill" lights="grey" className="component-library-window component-detail-demo-window">
                <div className="component-detail-viewport">
                    <div className="component-detail-preview-content">
                        <span>Welcome in.</span>
                    </div>
                    {play > 0 && <PixelCurtain key={play} contained speed={speed} duration={duration} pixelSize={pixelSize} trailDuration={trailDuration} />}
                </div>
            </Window>
            <div className="border-t border-(--frame-line) bg-background px-4 py-4 [--primary:#c591b4] [--primary-foreground:#190f18] sm:px-5" aria-label="Pixel curtain controls">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.14em] text-muted-foreground">Customize preview</p>
                <SoundProvider enabled={soundEnabled} volume={0.45}>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="min-w-0 rounded-xl border border-(--frame-line) bg-muted/20 px-3 pt-3 text-xs font-medium text-foreground">
                            <div className="flex items-baseline justify-between gap-2">Speed <output className="font-mono text-[11px] text-muted-foreground">{speed.toFixed(1)}×</output></div>
                            <BubbleSlider aria-label="Speed" value={speed} min={0.5} max={2} step={0.1} onValueChange={setSpeed} format={(value) => `${value.toFixed(1)}×`} sound compact />
                        </div>
                        <div className="min-w-0 rounded-xl border border-(--frame-line) bg-muted/20 px-3 pt-3 text-xs font-medium text-foreground">
                            <div className="flex items-baseline justify-between gap-2">Duration <output className="font-mono text-[11px] text-muted-foreground">{duration}ms</output></div>
                            <BubbleSlider aria-label="Duration" value={duration} min={400} max={1600} step={40} onValueChange={setDuration} format={(value) => `${value}ms`} sound compact />
                        </div>
                        <div className="min-w-0 rounded-xl border border-(--frame-line) bg-muted/20 px-3 pt-3 text-xs font-medium text-foreground">
                            <div className="flex items-baseline justify-between gap-2">Pixel size <output className="font-mono text-[11px] text-muted-foreground">{pixelSize}px</output></div>
                            <BubbleSlider aria-label="Pixel size" value={pixelSize} min={1} max={5} step={0.5} onValueChange={setPixelSize} format={(value) => `${value}px`} sound compact />
                        </div>
                        <div className="min-w-0 rounded-xl border border-(--frame-line) bg-muted/20 px-3 pt-3 text-xs font-medium text-foreground">
                            <div className="flex items-baseline justify-between gap-2">Trail <output className="font-mono text-[11px] text-muted-foreground">{trailDuration}ms</output></div>
                            <BubbleSlider aria-label="Trail duration" value={trailDuration} min={200} max={1000} step={50} onValueChange={setTrailDuration} format={(value) => `${value}ms`} sound compact />
                        </div>
                    </div>
                </SoundProvider>
            </div>
        </ComponentPlayground>
    );
}
