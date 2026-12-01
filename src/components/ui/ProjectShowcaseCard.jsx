import { ArrowUpRight, Github } from 'lucide-react';
import { RimButton } from './rim-button';

export default function ProjectShowcaseCard({ title, role, description, image, hoverImage, address, liveUrl, sourceUrl, technologies = [] }) {
    return (
        <article className="group min-w-0 max-w-md text-foreground">
            <div className="relative isolate overflow-hidden rounded-[15px] bg-background">
                {hoverImage && <img src={hoverImage} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-200" />}
                <div className="relative origin-bottom overflow-hidden rounded-[15px] border border-zinc-700 bg-zinc-900 motion-safe:transition-transform motion-safe:duration-200 group-focus-within:translate-y-1.5 group-focus-within:scale-[.86] group-hover:translate-y-1.5 group-hover:scale-[.86]">
                    <div className="flex items-center gap-3 border-b border-zinc-700 bg-zinc-800 px-3 py-2 text-xs text-zinc-300">
                        <span aria-hidden="true" className="flex gap-1">{[0, 1, 2].map((dot) => <span key={dot} className="size-2 rounded-full bg-zinc-500" />)}</span>
                        <span className="min-w-0 truncate rounded-full bg-zinc-700/60 px-3 py-1">{address || title}</span>
                    </div>
                    {image && <img src={image} alt={`${title} screenshot`} loading="lazy" className="aspect-video w-full object-cover object-top" />}
                </div>
            </div>
            <div className="grid gap-4 px-2 pt-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="font-serif text-3xl italic tracking-tight [font-family:var(--font-instrument,serif)]">{title}</h3>
                        {role && <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{role}</p>}
                    </div>
                    <div className="flex gap-2">
                        {sourceUrl && <RimButton as="a" white className="dh-rim-button--icon" href={sourceUrl} target="_blank" rel="noreferrer" aria-label={`${title} source code`}><Github aria-hidden="true" /></RimButton>}
                        {liveUrl && <RimButton as="a" className="dh-rim-button--icon" href={liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${title} live demo`}><ArrowUpRight aria-hidden="true" /></RimButton>}
                    </div>
                </div>
                {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
                {technologies.length > 0 && (
                    <ul aria-label="Technologies" className="flex flex-wrap gap-1.5">
                        {technologies.map(({ name, icon }) => (
                            <li key={name} title={name} className="inline-grid min-h-8 place-items-center rounded-full border border-border bg-muted/40 px-2 text-xs">
                                {icon ? <img src={icon} alt={name} className="size-4 object-contain" /> : name}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </article>
    );
}
