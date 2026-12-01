import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Window } from '@/components/ui/stageshow/window';
import { componentPath } from './catalog';

export default function ComponentCards({ entries, heading: Heading = 'h2', showUpcoming = false }) {
    return (
        <ul className="component-library-cards">
            {entries.map(({ slug, title, category, description, poster }) => (
                <li key={slug}>
                    <Link href={componentPath(slug)} className="component-library-card" aria-label={title}>
                        <Window url="shivammer.me" lights="grey" className="component-library-window" aria-hidden="true">
                            <div className="component-library-card-preview" data-preview={slug}>
                                <span>{poster}</span>
                            </div>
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
                </li>
            ))}
            {showUpcoming && (
                <li className="flex min-h-64 flex-col justify-between overflow-hidden rounded-[14px] border border-dashed border-(--frame-line) bg-muted/20 p-5 text-foreground">
                    <span className="text-xs font-medium uppercase tracking-[.16em] text-muted-foreground">In the works</span>
                    <div className="space-y-2">
                        <span aria-hidden="true" className="font-instrument text-5xl italic text-muted-foreground">✳</span>
                        <Heading className="font-instrument text-3xl italic">More to come.</Heading>
                        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">More interactions are on the way. Check back soon.</p>
                    </div>
                </li>
            )}
        </ul>
    );
}
