import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Github, Loader2 } from 'lucide-react';
import { useCurtainReady } from '../../components/layout/CurtainReady';
import { useTheme } from '../../context/ThemeContext';
import {
    ContributionGraph,
    ContributionGraphBlock,
    ContributionGraphCalendar,
} from '../../components/ui/ContributionGraph';

const contributionPalettes = {
    light: ['#f1f5f9', '#86efac', '#22c55e', '#15803d', '#022c22'],
    dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
};

function ContributionTooltip({ activity, position }) {
    if (!activity || !position) return null;

    return createPortal(
        <div
            role="tooltip"
            className="pointer-events-none fixed z-99999"
            style={{
                left: position.x,
                top: position.y,
                transform: 'translate(-50%, calc(-100% - 10px))',
            }}
        >
            <div className="flex flex-col items-center whitespace-nowrap rounded-md border border-white/10 bg-zinc-950 px-3 py-2 text-white shadow-xl">
                <span className="text-xs font-semibold">
                    {activity.count} {activity.count === 1 ? 'contribution' : 'contributions'}
                </span>
                <time dateTime={activity.date} className="mt-0.5 text-[10px] text-zinc-400">
                    {activity.date}
                </time>
            </div>
        </div>,
        document.body
    );
}

const GitHubSection = () => {
    const entranceReady = useCurtainReady();
    const username = 'ShivamSinghMer';
    const graphRef = useRef(null);
    const graphViewportRef = useRef(null);
    const graphInView = useInView(graphRef, { once: true, margin: '-40px 0px' });
    const shouldReduceMotion = useReducedMotion();
    const { theme } = useTheme();
    const [graphBlockSize, setGraphBlockSize] = useState(7);
    const [contributionData, setContributionData] = useState([]);
    const [totalContributions, setTotalContributions] = useState(0);
    const [hoveredBlock, setHoveredBlock] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const viewport = graphViewportRef.current;
        if (!viewport || contributionData.length === 0) return;

        const firstWeekday = new Date(`${contributionData[0].date}T00:00:00Z`).getUTCDay();
        const weekCount = Math.ceil((contributionData.length + firstWeekday) / 7);
        const observer = new ResizeObserver(([entry]) => {
            const gap = 2;
            const size = (entry.contentRect.width + gap) / weekCount - gap;
            setGraphBlockSize(Math.max(3, Math.min(12, size)));
        });

        observer.observe(viewport);
        return () => observer.disconnect();
    }, [contributionData.length]);

    useEffect(() => {
        const controller = new AbortController();
        const fetchData = async () => {
            try {
                const res = await fetch('/api/github', { signal: controller.signal });
                if (!res.ok) {
                    if (!controller.signal.aborted) setError(true);
                    return;
                }
                const data = await res.json();
                if (controller.signal.aborted) return;

                setContributionData(data.contributions);
                setTotalContributions(data.totalContributions);
            } catch {
                if (!controller.signal.aborted) setError(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, [attempt]);

    function retry() {
        setError(false);
        setLoading(true);
        setAttempt((current) => current + 1);
    }

    function showTooltip(event, activity) {
        const rect = event.currentTarget.getBoundingClientRect();
        setHoveredBlock({
            activity,
            x: rect.left + rect.width / 2,
            y: rect.top,
        });
    }

    const graphVisible = graphInView || shouldReduceMotion;
    const legend = contributionPalettes[theme === 'dark' ? 'dark' : 'light'];

    return (
        <>
            <ContributionTooltip
                activity={hoveredBlock?.activity}
                position={hoveredBlock ? { x: hoveredBlock.x, y: hoveredBlock.y } : null}
            />

            <motion.section
                aria-labelledby="github-activity-title"
                initial={{ opacity: 0, y: 24 }}
                whileInView={entranceReady ? { opacity: 1, y: 0 } : undefined}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto w-full max-w-225 font-sans"
            >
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

                    <a
                        href={`https://github.com/${username}`}
                        target="_blank"
                        rel="noreferrer"
                        className="group/link inline-flex items-center gap-1 pb-1 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                    >
                        <span>@{username}</span>
                        <ArrowUpRight size={16} className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                    </a>
                </header>

                <div
                    ref={graphRef}
                    className="rounded-2xl border border-black/10 bg-white/70 p-4 shadow-[0_20px_50px_-36px_rgba(0,0,0,0.35)] sm:rounded-3xl sm:p-6 dark:border-white/10 dark:bg-zinc-950/65"
                >
                    {loading ? (
                        <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-muted-foreground">
                            <Loader2 className="animate-spin text-emerald-500" size={24} aria-hidden="true" />
                            <span className="text-xs">Loading contribution history</span>
                        </div>
                    ) : error ? (
                        <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
                            <p role="status" className="text-sm text-muted-foreground">
                                GitHub activity is temporarily unavailable.
                            </p>
                            <button
                                type="button"
                                className="rounded-sm text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                                onClick={retry}
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
                                        Contributions
                                    </p>
                                    <p className="mt-1 flex items-baseline gap-2">
                                        <span className="text-3xl font-semibold tabular-nums tracking-tight text-foreground sm:text-4xl">
                                            {totalContributions.toLocaleString()}
                                        </span>
                                        <span className="text-sm text-muted-foreground">in the past year</span>
                                    </p>
                                </div>
                                <span className="rounded-full border border-black/10 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.12em] text-muted-foreground dark:border-white/10">
                                    Daily activity
                                </span>
                            </div>

                            <div ref={graphViewportRef} className="w-full min-w-0">
                                <ContributionGraph
                                    data={contributionData}
                                    totalCount={totalContributions}
                                    blockSize={graphBlockSize}
                                    blockMargin={2}
                                    blockRadius={2}
                                    fontSize={10}
                                    className="w-full min-w-0"
                                >
                                    <ContributionGraphCalendar
                                        title={`${username} contribution history`}
                                        className="w-full"
                                    >
                                        {({ activity, dayIndex, weekIndex }) => {
                                            const delay = graphVisible && !shouldReduceMotion
                                                ? Math.min(weekIndex * 8 + dayIndex * 4, 480)
                                                : 0;

                                            return (
                                                <ContributionGraphBlock
                                                    activity={activity}
                                                    dayIndex={dayIndex}
                                                    weekIndex={weekIndex}
                                                    aria-label={`${activity.count} contributions on ${activity.date}`}
                                                    className="cursor-pointer transition-opacity hover:opacity-75"
                                                    style={{
                                                        opacity: graphVisible ? 1 : 0,
                                                        transform: graphVisible ? 'translateY(0)' : 'translateY(3px)',
                                                        transition: shouldReduceMotion ? 'none' : 'opacity 220ms ease, transform 220ms ease',
                                                        transitionDelay: `${delay}ms`,
                                                    }}
                                                    onMouseEnter={(event) => showTooltip(event, activity)}
                                                    onMouseLeave={() => setHoveredBlock(null)}
                                                />
                                            );
                                        }}
                                    </ContributionGraphCalendar>
                                </ContributionGraph>
                            </div>

                            <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4 dark:border-white/10">
                                <span className="text-xs text-muted-foreground">Hover a day to see its count</span>
                                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground" aria-label="Contribution levels">
                                    <span>Less</span>
                                    <div className="flex items-center gap-1" aria-hidden="true">
                                        {legend.map((color) => (
                                            <span
                                                key={color}
                                                className="size-2.5 rounded-[2px]"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                    <span>More</span>
                                </div>
                            </footer>
                        </>
                    )}
                </div>
            </motion.section>
        </>
    );
};

export default GitHubSection;
