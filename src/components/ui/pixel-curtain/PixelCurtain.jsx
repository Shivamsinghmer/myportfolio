const columnCount = 12;
const rowCount = 47;
const wakeColumns = 34;
const wakePatternCount = 6;
const palette = ['#0a0a0a', '#292929', '#606060', '#a6a6a6', '#ededed', '#fff'];
const panelEase = { x1: 0.44, x2: 0.28 };

function grain(row, column, seed) {
    const mixed = Math.imul(row + seed, 1597334677) ^ Math.imul(column + 1, 3812015801);
    return ((mixed ^ (mixed >>> 16)) & 255) / 255;
}

function pixelColor(row, column, seed) {
    const noise = grain(row, column, seed);
    const edge = 6.8 + Math.sin(row * 0.44 + seed) * 2.1 + Math.sin(row * 0.93 + seed) * 1.4;

    if (column > edge) return noise > 0.94 ? palette[2] : 'transparent';
    if (column === 0) return palette[noise > 0.84 ? 2 : 0];
    if (noise < 0.24) return 'transparent';
    if (column < 4) return palette[noise > 0.86 ? 5 : noise > 0.58 ? 4 : 3];
    return palette[noise > 0.91 ? 4 : noise > 0.65 ? 3 : 1];
}

function pixelPattern(colorAtRow) {
    const bands = [];
    let start = 0;
    const firstColor = colorAtRow(0);
    let color = firstColor;
    for (let row = 1; row <= rowCount; row++) {
        const nextColor = row < rowCount ? colorAtRow(row) : null;
        if (nextColor === color) continue;
        bands.push(`${color} ${(100 * start / rowCount).toFixed(3)}% ${(100 * row / rowCount).toFixed(3)}%`);
        start = row;
        color = nextColor;
    }
    return bands.length === 1
        ? `linear-gradient(${firstColor}, ${firstColor})`
        : `linear-gradient(to bottom, ${bands.join(', ')})`;
}

function makeTrail(seed) {
    return Array.from({ length: columnCount }, (_, column) =>
        pixelPattern((row) => pixelColor(row, column, seed)));
}

// Invert the panel curve so each wake column lights up as the edge passes it.
function timeAtDistance(distance) {
    let low = 0;
    let high = 1;
    for (let step = 0; step < 14; step++) {
        const point = (low + high) / 2;
        if (point ** 2 * (3 - 2 * point) < distance) low = point;
        else high = point;
    }

    const point = (low + high) / 2;
    return 3 * panelEase.x1 * (1 - point) ** 2 * point
        + 3 * panelEase.x2 * (1 - point) * point ** 2 + point ** 3;
}

const curtainSides = [
    { side: 'left', direction: -1, seed: 13 },
    { side: 'right', direction: 1, seed: 61 },
].map(({ side, direction, seed }) => ({
    side,
    trail: makeTrail(seed),
    wake: Array.from({ length: wakeColumns }, (_, column) => {
        const variation = grain(column, 0, seed);
        const distance = (column + 0.4 + variation * 0.5) / wakeColumns;
        return {
            left: `${50 + direction * distance * 50}%`,
            '--wake-time': timeAtDistance(distance).toFixed(4),
            '--wake-life': `${300 + Math.round(variation * 100)}ms`,
            '--wake-offset': 1 + Math.round(variation * 42),
            backgroundImage: `var(--wake-pattern-${(column + seed) % wakePatternCount})`,
        };
    }),
}));

const patternStyles = {
    '--pixel-size': 'clamp(1.5px, 0.2vw, 2.5px)',
    '--line-delay': '155ms',
    '--line-draw': '375ms',
    '--panel-delay': 'calc(var(--line-delay) + var(--line-draw) + 70ms)',
    '--panel-travel': '920ms',
    '--wake-tail': '400ms',
    '--pixel-rows': rowCount,
    '--panel-ease': `cubic-bezier(${panelEase.x1}, 0, ${panelEase.x2}, 1)`,
};
for (let pattern = 0; pattern < wakePatternCount; pattern++) {
    patternStyles[`--wake-pattern-${pattern}`] = pixelPattern((row) => {
        const noise = grain(row, pattern, 131);
        if (noise < 0.78) return 'transparent';
        return palette[noise > 0.96 ? 5 : noise > 0.92 ? 4 : 2];
    });
}

const pixels = 'w-(--pixel-size) bg-repeat-y [background-size:100%_calc(var(--pixel-size)*var(--pixel-rows))]';

// Keep the keyframes with the installable component so it only needs Tailwind.
const motion = `
@keyframes pc-seam-draw { to { transform: translateX(-50%) scaleY(1); } }
@keyframes pc-seam-fade { to { opacity: 0; } }
@keyframes pc-left { to { transform: translateX(-100%); } }
@keyframes pc-right { to { transform: translateX(100%); } }
@keyframes pc-light {
  0%, 100% { opacity: 0; }
  19%, 62% { opacity: 1; }
}
@keyframes pc-blink {
  0%, 100% { opacity: .9; }
  27% { opacity: .24; }
  61% { opacity: .7; }
  83% { opacity: .48; }
}
@keyframes pc-decay {
  0%, 100% { opacity: 0; }
  13% { opacity: .9; }
  33% { opacity: .46; }
  48% { opacity: .64; }
  74% { opacity: .26; }
}
@keyframes pc-clear {
  from { opacity: 1; }
  to { opacity: 0; visibility: hidden; }
}`;

export default function PixelCurtain({
    contained = false,
    speed = 1,
    duration = 920,
    pixelSize,
    trailDuration = 400,
    className = '',
} = {}) {
    const pace = Number.isFinite(speed) && speed > 0 ? speed : 1;
    const travel = Number.isFinite(duration) && duration > 0 ? duration : 920;
    const trail = Number.isFinite(trailDuration) && trailDuration >= 0 ? trailDuration : 400;
    const size = Number.isFinite(pixelSize) && pixelSize > 0 ? `${pixelSize}px` : patternStyles['--pixel-size'];
    const styles = {
        ...patternStyles,
        '--pixel-size': size,
        '--line-delay': `${155 / pace}ms`,
        '--line-draw': `${375 / pace}ms`,
        '--panel-travel': `${travel / pace}ms`,
        '--wake-tail': `${trail / pace}ms`,
        '--wake-scale': 1 / pace,
    };
    return (
        <>
            <style href="pixel-curtain-motion" precedence="default">{motion}</style>
            <div
                className={`${contained ? 'absolute z-[2]' : 'fixed z-[10000]'} pointer-events-none inset-0 overflow-hidden animate-[pc-clear_calc(var(--panel-delay)+var(--panel-travel)+var(--wake-tail))_step-end_both] motion-reduce:hidden ${className}`}
                style={styles}
                data-pixel-curtain={contained ? undefined : ''}
                data-pixel-curtain-preview={contained ? '' : undefined}
                aria-hidden="true"
            >
                <div className="absolute inset-0">
                    {curtainSides.flatMap(({ side, wake }) => wake.map((style, column) => (
                        <span key={`${side}-${column}`} style={style} className={`${pixels} absolute inset-y-0 opacity-0 [background-position:0_calc(var(--wake-offset)*var(--pixel-size))] animate-[pc-decay_calc(var(--wake-life)*var(--wake-scale))_ease-out_calc(var(--panel-delay)+var(--wake-time)*var(--panel-travel))_both]`} />
                    )))}
                </div>
                {curtainSides.map(({ side, trail }) => (
                    <div className={`${side === 'left' ? 'left-0 [animation-name:pc-left]' : 'right-0 [animation-name:pc-right]'} absolute inset-y-0 z-[1] w-[calc(50%+1px)] bg-black [animation-duration:var(--panel-travel)] [animation-delay:var(--panel-delay)] [animation-timing-function:var(--panel-ease)] [animation-fill-mode:forwards]`} key={side}>
                        <div className={`${side === 'left' ? 'left-full' : 'right-full flex-row-reverse'} absolute inset-y-0 flex opacity-0 animate-[pc-light_calc(var(--panel-travel)+155ms)_ease-in-out_var(--panel-delay)_both]`}>
                            {trail.map((backgroundImage, column) => (
                                <span key={column} style={{ backgroundImage }} className={`${pixels} flex-none nth-[3n+1]:animate-[pc-blink_165ms_steps(1,end)_calc(var(--panel-delay)+25ms)_5] nth-[3n+2]:animate-[pc-blink_190ms_steps(1,end)_calc(var(--panel-delay)+70ms)_4_reverse]`} />
                            ))}
                        </div>
                    </div>
                ))}
                <div className="absolute inset-y-0 left-1/2 z-[2] w-px origin-center bg-white shadow-[0_0_5px_rgb(255_255_255/.54)] [transform:translateX(-50%)_scaleY(0)] animate-[pc-seam-draw_var(--line-draw)_cubic-bezier(.4,0,.35,1)_var(--line-delay)_both,pc-seam-fade_135ms_ease-out_var(--panel-delay)_forwards]" />
            </div>
        </>
    );
}
