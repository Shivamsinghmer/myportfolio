import { useState } from 'react';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';

const WIDTH = 700;
const HEIGHT = 158;
const readoutClasses = 'mx-4 rounded-xl border border-border bg-muted/25 px-3 py-2.5 sm:mr-7 sm:ml-auto sm:max-w-78 sm:px-4';
const plotClasses = 'relative mt-3 h-36 sm:h-44';
const axisClasses = 'grid grid-cols-7 border-t border-border pt-2 text-center text-[0.65rem] text-muted-foreground sm:text-xs';
const number = new Intl.NumberFormat('en-US');
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const digits = '0123456789'.split('');
const series = [
    { key: 'totalUsers', label: 'Visitors', color: 'text-blue-600 dark:text-[#378be2]' },
    { key: 'screenPageViews', label: 'Views', color: 'text-foreground' },
];

function linePath(points) {
    return points.map(({ x, y }, index) => {
        if (index === 0) return `M${x},${y}`;
        const previous = points[index - 1];
        const midpoint = (previous.x + x) / 2;
        return `C${midpoint},${previous.y} ${midpoint},${y} ${x},${y}`;
    }).join(' ');
}

function RollingNumber({ value, columns, alignStart = false }) {
    const formatted = String(value);
    const slots = alignStart ? formatted.padEnd(columns) : formatted.padStart(columns);
    return (
        <>
            <span className="sr-only">{formatted}</span>
            <span aria-hidden="true" className="inline-flex h-[1lh] align-top">
                {Array.from(slots, (character, index) => {
                    const digit = digits.indexOf(character);
                    if (digit < 0) return <span key={index} className={character === ',' ? 'w-[0.45ch]' : 'w-[1ch]'}>{character}</span>;
                    return (
                        <span key={index} className="h-[1lh] w-[1ch] overflow-hidden">
                            <span className="block motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: `translateY(${-digit * 10}%)` }}>
                                {digits.map((value) => <span key={value} className="block h-[1lh]">{value}</span>)}
                            </span>
                        </span>
                    );
                })}
            </span>
        </>
    );
}

export function TrafficChartSkeleton() {
    return (
        <div aria-hidden="true" className="pt-5 pb-4">
            <div className={readoutClasses}>
                <div className="grid grid-cols-3 text-xs font-medium text-muted-foreground">
                    <span>Date</span>
                    <span className="text-right">Visitors</span>
                    <span className="text-right">Views</span>
                </div>
                <div className="grid h-9 grid-cols-3 items-center pt-1">
                    <LoadingSkeleton className="h-4 w-12" />
                    <LoadingSkeleton className="h-5 w-8 justify-self-end" />
                    <LoadingSkeleton className="h-5 w-11 justify-self-end" />
                </div>
            </div>
            <div className={plotClasses}>
                <LoadingSkeleton className="mx-4 h-full rounded-none [mask-image:repeating-linear-gradient(to_bottom,#000_0_1px,transparent_1px_25%)] sm:mx-7" />
            </div>
            <div className={axisClasses}>
                {Array.from({ length: 7 }, (_, index) => <LoadingSkeleton key={index} className="my-1 h-2 w-5 justify-self-center" />)}
            </div>
        </div>
    );
}

export default function TrafficChart({ days }) {
    const [hovered, setHovered] = useState(null);
    const [focused, setFocused] = useState(null);
    const peak = days.reduce((best, day, index) => day.screenPageViews > days[best].screenPageViews ? index : best, 0);
    const max = Math.max(1, ...days.flatMap((day) => [day.totalUsers, day.screenPageViews]));
    const active = hovered ?? focused;
    const selected = active ?? peak;
    const selectedDay = days[selected];
    const [month, dayOfMonth] = date.format(new Date(selectedDay.date)).split(' ');
    const x = (index) => (index + 0.5) * WIDTH / days.length;
    const y = (value) => HEIGHT - 9 - value / max * (HEIGHT - 22);

    return (
        <figure aria-label="Daily visitors and views" className="pt-5 pb-4">
            <div className={readoutClasses}>
                <table className="w-full table-fixed text-xs">
                    <caption className="sr-only">Selected day traffic</caption>
                    <thead className="text-muted-foreground">
                        <tr>
                            <th scope="col" className="text-left font-medium">Date</th>
                            {series.map(({ key, label, color }) => (
                                <th key={key} scope="col" className="text-right font-medium">
                                    <span className={`mr-1.5 inline-block h-0.5 w-3 align-middle bg-current ${color}`} aria-hidden="true" />{label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="tabular-nums">
                        <tr>
                            <td className="pt-1 align-baseline text-base leading-8 font-medium text-foreground sm:text-lg">
                                <time dateTime={selectedDay.date} className="inline-flex gap-1 whitespace-nowrap">
                                    <span key={month} className="motion-safe:animate-[fade-in_200ms_ease-out]">{month}</span>
                                    <RollingNumber value={dayOfMonth} columns={2} alignStart />
                                </time>
                            </td>
                            {series.map(({ key, color }) => (
                                <td key={key} className={`pt-1 text-right align-baseline text-[1.45rem] leading-8 font-semibold tracking-tight sm:text-[1.65rem] ${color}`}>
                                    <RollingNumber value={number.format(selectedDay[key])} columns={number.format(max).length} />
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>
            <div className={plotClasses} onPointerLeave={() => setHovered(null)}>
                <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                    <line x1={x(selected)} x2={x(selected)} y1="0" y2={HEIGHT - 9} className="stroke-border" vectorEffect="non-scaling-stroke" strokeDasharray="3 4" />
                    {series.map(({ key, color }) => {
                        const points = days.map((day, index) => ({ x: x(index), y: y(day[key]) }));
                        return <path key={key} d={linePath(points)} className={color} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
                    })}
                </svg>
                {series.map(({ key, color }) => (
                    <span key={key} aria-hidden="true" className={`pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-2 ring-background ${color}`} style={{ left: `${x(selected) / WIDTH * 100}%`, top: `${y(days[selected][key]) / HEIGHT * 100}%` }} />
                ))}
                <div className="absolute inset-0 grid grid-cols-7">
                    {days.map((day, index) => (
                        <button key={day.date} type="button" aria-label={`${date.format(new Date(day.date))}, ${number.format(day.totalUsers)} visitors, ${number.format(day.screenPageViews)} views`} className="cursor-crosshair border-0 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring" onPointerEnter={() => setHovered(index)} onFocus={() => setFocused(index)} onBlur={() => setFocused(null)} onClick={() => setFocused(index)} />
                    ))}
                </div>
            </div>
            <figcaption className={axisClasses} aria-hidden="true">
                {days.map((day) => <span key={day.date}>{date.format(new Date(day.date))}</span>)}
            </figcaption>
        </figure>
    );
}
