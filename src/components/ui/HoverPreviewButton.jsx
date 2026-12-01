import { ArrowUpRight } from 'lucide-react';
import { RimButton } from './rim-button';

export default function HoverPreviewButton({ href, label, image, icon, external = false }) {
    return (
        <span className="group/preview relative inline-block">
            {image && (
                <span aria-hidden="true" className="pointer-events-none invisible absolute bottom-full left-0 z-10 mb-2 w-56 max-w-[calc(100vw-3rem)] overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 opacity-0 shadow-xl group-focus-within/preview:visible group-focus-within/preview:opacity-100 group-hover/preview:visible group-hover/preview:opacity-100 motion-safe:translate-y-1 motion-safe:transition-[translate,opacity] motion-safe:group-focus-within/preview:translate-y-0 motion-safe:group-hover/preview:translate-y-0">
                    <img src={image} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-zinc-950/90 px-3 py-2 text-xs font-medium text-white">{label}<ArrowUpRight size={14} /></span>
                </span>
            )}
            <RimButton as="a" white href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
                {icon}{label}
            </RimButton>
        </span>
    );
}
