'use client';

import { useState } from 'react';
import { ContributionGraph, ContributionGraphBlock, ContributionGraphCalendar, ContributionTooltip } from './ContributionGraph';

export default function GitHubStats({ activity, total, label = 'GitHub contributions', compact = false }) {
    const [hoveredBlock, setHoveredBlock] = useState(null);
    const count = total ?? activity.reduce((sum, day) => sum + day.count, 0);
    const calendarActivity = compact ? activity.slice(-182) : activity;

    function showTooltip(event, day) {
        const rect = event.currentTarget.getBoundingClientRect();
        setHoveredBlock({
            activity: day,
            x: rect.left + rect.width / 2,
            y: rect.top,
        });
    }

    return (
        <section aria-label={label} className={`min-w-0 w-full border border-border bg-background text-foreground ${compact ? 'rounded-xl p-2' : 'rounded-2xl p-4 sm:p-6'}`}>
            <ContributionTooltip
                activity={hoveredBlock?.activity}
                position={hoveredBlock ? { x: hoveredBlock.x, y: hoveredBlock.y } : null}
            />
            {compact ? (
                <div className="mb-1 flex items-baseline justify-between gap-2">
                    <p className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">Contributions</p>
                    <p className="flex items-baseline gap-1">
                        <strong className="text-xl font-semibold tabular-nums tracking-tight">{count.toLocaleString('en-US')}</strong>
                        <span className="text-[10px] text-muted-foreground">total</span>
                    </p>
                </div>
            ) : (
                <>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Contributions</p>
                    <p className="mb-4 mt-1 flex flex-wrap items-baseline gap-2">
                        <strong className="text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">{count.toLocaleString('en-US')}</strong>
                        <span className="text-sm text-muted-foreground">in this period</span>
                    </p>
                </>
            )}
            {calendarActivity.length ? (
                <ContributionGraph data={calendarActivity} totalCount={count} blockSize={compact ? 4 : 9} blockMargin={2} fontSize={compact ? 8 : 10} className="w-full min-w-0">
                    <ContributionGraphCalendar title={label} tabIndex={0} aria-label={`${label} calendar`}>
                        {({ activity: day, dayIndex, weekIndex }) => (
                            <ContributionGraphBlock
                                activity={day}
                                dayIndex={dayIndex}
                                weekIndex={weekIndex}
                                aria-label={`${day.count} contributions on ${day.date}`}
                                className="cursor-pointer transition-opacity hover:opacity-75"
                                onMouseEnter={(event) => showTooltip(event, day)}
                                onMouseLeave={() => setHoveredBlock(null)}
                            />
                        )}
                    </ContributionGraphCalendar>
                </ContributionGraph>
            ) : <p className="text-sm text-muted-foreground">No contribution history for this period.</p>}
            {!compact && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    <p>{hoveredBlock ? `${hoveredBlock.activity.date} · ${hoveredBlock.activity.count} contributions` : 'Point at or tap a day to see its count.'}</p>
                    <span className="flex items-center gap-1.5" aria-label="Scale from fewer to more contributions">
                        Less {['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'].map((color) => <span key={color} aria-hidden="true" className="size-2.5 rounded-xs" style={{ background: color }} />)} More
                    </span>
                </div>
            )}
        </section>
    );
}
