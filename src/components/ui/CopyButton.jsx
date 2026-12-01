'use client';

import { Check } from 'lucide-react';
import { useSensoryUI } from './sensory-ui/config/provider';

export default function CopyButton({ copied, label, onClick }) {
    const { playSound } = useSensoryUI();

    function handleClick() {
        void playSound('hero.milestone', { pack: 'crisp' });
        void onClick();
    }

    return (
        <button
            type="button"
            aria-label={label}
            data-copied={copied}
            onClick={handleClick}
            className="group/copy ml-auto grid h-11 w-[4.5rem] shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg border border-white/10 bg-[#272830] font-sans text-[13px]/[1.35] font-medium text-zinc-100 hover:border-white/15 hover:bg-[#33343e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8caff] data-[copied=true]:rounded-2xl data-[copied=true]:border-emerald-400/35 data-[copied=true]:bg-emerald-700 data-[copied=true]:text-white data-[copied=true]:hover:bg-emerald-700 motion-safe:transition-[background-color,border-color,border-radius,scale] motion-safe:duration-200 motion-safe:ease-out motion-safe:active:scale-95 sm:h-9"
        >
            <span aria-hidden="true" className="col-start-1 row-start-1 group-data-[copied=true]/copy:opacity-0 motion-safe:transition-[translate,opacity] motion-safe:duration-150 motion-safe:group-data-[copied=true]/copy:-translate-y-1">Copy</span>
            <Check aria-hidden="true" strokeWidth={2.5} className="col-start-1 row-start-1 size-4 opacity-0 group-data-[copied=true]/copy:opacity-100 motion-safe:translate-y-1 motion-safe:scale-75 motion-safe:transition-[translate,scale,opacity] motion-safe:duration-200 motion-safe:group-data-[copied=true]/copy:translate-y-0 motion-safe:group-data-[copied=true]/copy:scale-100" />
        </button>
    );
}
