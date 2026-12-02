import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Window } from '@/components/ui/stageshow/window';
import { componentPath } from './catalog';
import ComponentCardPreview from './ComponentCardPreview';
import LiveCatalogPreview from './LiveCatalogPreview';

export default function ComponentCards({ entries, heading: Heading = 'h2', showUpcoming = false, interactive = false }) {
    return (
        <>
            <ul className="component-library-cards">
                {entries.map(({ slug, title, category, description, poster }) => (
                    <li key={slug} className={interactive ? 'component-library-card min-w-0' : undefined}>
                        {interactive && (
                            <Window url="shivammer.me" lights="grey" className="component-library-window">
                                <LiveCatalogPreview slug={slug} title={title} poster={poster} />
                            </Window>
                        )}
                        {interactive ? (
                            <Link href={componentPath(slug)} className="component-library-card-content rounded-b-[14px]" aria-label={`${title} documentation`}>
                                <div>
                                    <span className="component-library-category">{category}</span>
                                    <Heading>{title}</Heading>
                                    <p>{description}</p>
                                </div>
                                <ArrowUpRight size={18} aria-hidden="true" />
                            </Link>
                        ) : (
                        <Link href={componentPath(slug)} className="component-library-card" aria-label={title}>
                            <Window url="shivammer.me" lights="grey" className="component-library-window" aria-hidden="true">
                                <ComponentCardPreview slug={slug} poster={poster} />
                            </Window>
                            <div className="component-library-card-content">
                                <div>
                                    <span className="component-library-category">{category}</span>
                                    <Heading>{title}</Heading>
                                    <p>{description}</p>
                                </div>
                                <ArrowUpRight size={18} aria-hidden="true" />
                            </div>
                        </Link>
                        )}
                    </li>
                ))}
            </ul>
            {showUpcoming && (
                <section className="mt-7 grid overflow-hidden rounded-[14px] border border-(--frame-line) bg-muted/30 sm:mt-9 sm:grid-cols-[1fr_1fr]" aria-label="Upcoming components">
                    <div className="self-center px-5 py-6 sm:px-7">
                        <Heading className="font-instrument text-[2.125rem] leading-none tracking-tight">More to come.</Heading>
                        <p className="mt-2 max-w-56 text-sm leading-relaxed text-muted-foreground">New demos and source code will appear here as they’re ready.</p>
                    </div>
                    <div aria-hidden="true" className="relative h-25 min-w-0 overflow-hidden [mask-image:linear-gradient(black_62%,transparent)] sm:h-full sm:min-h-36">
                        <Window title="Drafts" lights="grey" className="component-library-window absolute top-0 right-5 left-5 [--ss-text-strong:var(--ss-text)] sm:top-5 sm:-right-5 sm:left-0">
                            <div className="grid gap-2 bg-white p-3 dark:bg-[#15161c]">
                                {['w-2/3', 'w-1/2', 'w-3/5'].map((width, index) => (
                                    <div key={width} className="flex items-center gap-2.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2 dark:border-white/8 dark:bg-white/4">
                                        <span className={`size-2 shrink-0 rounded-sm ${index === 0 ? 'bg-[#d2a3be]' : 'bg-zinc-300 dark:bg-white/20'}`} />
                                        <span className={`h-1.5 rounded-full bg-zinc-300 dark:bg-white/20 ${width}`} />
                                    </div>
                                ))}
                            </div>
                        </Window>
                    </div>
                </section>
            )}
        </>
    );
}
