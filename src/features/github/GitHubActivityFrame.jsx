import { ArrowUpRight, Github } from 'lucide-react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';

export const githubUsername = 'ShivamSinghMer';

export function GitHubActivityFrame({ children, graphRef, loading = false }) {
    return (
        <section aria-labelledby="github-activity-title" className="mx-auto w-full max-w-225 font-sans">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-5 dark:border-white/10">
                <div>
                    <p className="mb-2 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
                        <Github size={14} aria-hidden="true" />
                        Open source
                    </p>
                    <h2 id="github-activity-title" className="font-instrument text-4xl italic tracking-tight text-foreground sm:text-5xl">
                        GitHub <span className="font-inter text-3xl not-italic font-light text-muted-foreground sm:text-4xl">Activity</span>
                    </h2>
                </div>
                <a href={`https://github.com/${githubUsername}`} target="_blank" rel="noreferrer" className="group/link inline-flex items-center gap-1 pb-1 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground">
                    <span>@{githubUsername}</span>
                    <ArrowUpRight size={16} className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </a>
            </header>
            {loading && <p className="sr-only" role="status">Loading contribution history</p>}
            <div ref={graphRef} aria-busy={loading} className="rounded-2xl border border-black/10 bg-white/70 p-4 shadow-[0_20px_50px_-36px_rgba(0,0,0,0.35)] sm:rounded-3xl sm:p-6 dark:border-white/10 dark:bg-zinc-950/65">
                {children}
            </div>
        </section>
    );
}

export function GitHubActivitySkeleton() {
    return (
        <div aria-hidden="true" className="[container-type:inline-size]">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Contributions</p>
                    <div className="mt-1 flex h-9 items-center gap-2 sm:h-10">
                        <LoadingSkeleton className="h-6 w-16 sm:h-7" />
                        <span className="text-sm text-muted-foreground">in the past year</span>
                    </div>
                </div>
                <span className="rounded-full border border-black/10 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.12em] text-muted-foreground dark:border-white/10">Daily activity</span>
            </div>
            <div className="mb-1.5 flex justify-around">
                {Array.from({ length: 6 }, (_, index) => <LoadingSkeleton key={index} className="h-2 w-4" />)}
            </div>
            <LoadingSkeleton className="h-[calc(7*var(--cell))] w-full rounded-none [--cell:clamp(5px,1.88cqw,14px)]" style={{
                maskImage: 'repeating-linear-gradient(to right, black 0 calc(var(--cell) - 2px), transparent 0 var(--cell)), repeating-linear-gradient(to bottom, black 0 calc(var(--cell) - 2px), transparent 0 var(--cell))',
                maskComposite: 'intersect',
            }} />
            <div className="mt-5 flex min-h-4 items-center justify-between border-t border-black/10 pt-4 dark:border-white/10">
                <LoadingSkeleton className="h-2.5 w-28" />
                <LoadingSkeleton className="h-2.5 w-20" />
            </div>
        </div>
    );
}

export function GitHubActivityFallback() {
    return <GitHubActivityFrame loading><GitHubActivitySkeleton /></GitHubActivityFrame>;
}
