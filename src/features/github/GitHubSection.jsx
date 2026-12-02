import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { GitHubActivityFrame, GitHubActivitySkeleton, githubUsername } from './GitHubActivityFrame';
import {
    ContributionGraph,
    ContributionGraphBlock,
    ContributionGraphCalendar,
    ContributionTooltip,
} from '../../components/ui/ContributionGraph';

const contributionPalettes = {
    light: ['#f1f5f9', '#86efac', '#22c55e', '#15803d', '#022c22'],
    dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
};

const GitHubSection = () => {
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

            <GitHubActivityFrame graphRef={graphRef} loading={loading}>
                <div>
                    {loading ? (
                        <GitHubActivitySkeleton />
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
                                        title={`${githubUsername} contribution history`}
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
            </GitHubActivityFrame>
        </>
    );
};

export default GitHubSection;
