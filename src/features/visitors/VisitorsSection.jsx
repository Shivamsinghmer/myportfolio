'use client';

import { Caveat } from 'next/font/google';
import { CornerDownLeft, TrendingDown, TrendingUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import TrafficChart, { TrafficChartSkeleton } from './TrafficChart';

const caveat = Caveat({ subsets: ['latin'], weight: '400', preload: false });
const metrics = [
    ['totalUsers', 'Visitors'],
    ['sessions', 'Sessions'],
    ['screenPageViews', 'Views'],
    ['averageSessionDuration', 'Avg. session'],
];
const formatCount = new Intl.NumberFormat('en-US');
const formatChange = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });

function Metric({ label, value, previous, isTime, loading }) {
    const seconds = Math.round(value);
    const duration = seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`;
    const change = previous > 0 ? (value - previous) / previous : null;
    const Trend = change < 0 ? TrendingDown : TrendingUp;

    return (
        <div className="min-w-0 border-r border-b border-border bg-background px-4 py-4 [background-image:repeating-linear-gradient(45deg,transparent_0_13px,var(--color-border)_14px,transparent_15px),repeating-linear-gradient(-45deg,transparent_0_13px,var(--color-border)_14px,transparent_15px)] [background-blend-mode:soft-light] last:border-r-0 max-sm:[&:nth-child(even)]:border-r-0 sm:px-5 sm:py-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
                {loading ? (
                    <LoadingSkeleton className="my-0.5 h-5 w-14 sm:h-6 sm:w-16" />
                ) : (
                    <span className="text-2xl font-semibold leading-none tracking-tight sm:text-[1.75rem]">{value == null ? '—' : isTime ? duration : formatCount.format(value)}</span>
                )}
                {change !== null && (
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${change < 0 ? 'text-red-700 dark:text-red-400' : change > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                        {change !== 0 && <Trend className="size-3" aria-hidden="true" />}
                        {formatChange.format(change)}<span className="sr-only"> vs. the previous seven days</span>
                    </span>
                )}
            </dd>
        </div>
    );
}

export default function VisitorsSection() {
    const section = useRef(null);
    const [report, setReport] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        async function loadReport() {
            try {
                const response = await fetch('/api/visitors', { signal: controller.signal });
                const data = response.ok ? await response.json() : null;
                if (!controller.signal.aborted) setReport(data ?? { status: 'unavailable' });
            } catch {
                if (!controller.signal.aborted) setReport({ status: 'unavailable' });
            }
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            void loadReport();
        }, { rootMargin: '400px 0px' });

        observer.observe(section.current);
        return () => {
            observer.disconnect();
            controller.abort();
        };
    }, []);

    const ready = report?.status === 'ready';
    const loading = report === null;

    return (
        <section ref={section} id="visitors" aria-labelledby="visitors-title" className="frame-panel !px-0">
            <div className="relative border-y border-dashed border-border bg-background">
                <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-dashed border-border bg-muted/35 px-4 py-3.5 sm:px-7">
                    <h2 id="visitors-title" className="text-2xl font-semibold tracking-tight">Insights</h2>
                    <p className="text-xs text-muted-foreground min-[1400px]:sr-only" title="Compared with the preceding seven days">Last 7 complete days</p>
                </header>
                <div aria-hidden="true" className={`${caveat.className} absolute top-1 left-full ml-5 hidden w-32 rotate-3 text-center text-[1.65rem] leading-[1.04] text-muted-foreground min-[1400px]:block`}>
                    Visitors and views over the last 7 days
                    <CornerDownLeft className="mt-2 size-11 -rotate-12 opacity-70" strokeWidth={1} />
                </div>
                {loading && <p role="status" className="sr-only">Loading visitor stats</p>}
                <div aria-busy={loading}>
                    <dl className="grid grid-cols-2 sm:grid-cols-4">
                        {metrics.map(([key, label]) => (
                            <Metric key={key} label={label} value={ready ? report.current[key] : null} previous={ready ? report.previous[key] : null} isTime={key === 'averageSessionDuration'} loading={loading} />
                        ))}
                    </dl>
                    {loading ? <TrafficChartSkeleton /> : ready ? <TrafficChart days={report.days} /> : (
                        <p role="status" className="grid min-h-56 place-items-center px-4 text-center text-sm text-muted-foreground">
                            Visitor stats are currently unavailable.
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
