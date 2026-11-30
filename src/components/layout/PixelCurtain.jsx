import styles from './pixel-curtain.module.css';

const columnCount = 12;
const rowCount = 47;
const wakeColumns = 34;
const wakePatternCount = 6;
const palette = ['#0a0a0a', '#292929', '#606060', '#a6a6a6', '#ededed', '#fff'];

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
    const bands = Array.from({ length: rowCount }, (_, row) => {
        const start = 100 * row / rowCount;
        const end = 100 * (row + 1) / rowCount;
        return `${colorAtRow(row)} ${start.toFixed(3)}% ${end.toFixed(3)}%`;
    });
    return `linear-gradient(to bottom, ${bands.join(', ')})`;
}

function makeTrail(seed) {
    return Array.from({ length: columnCount }, (_, column) =>
        pixelPattern((row) => pixelColor(row, column, seed)));
}

// Match the panel's cubic-bezier(.45, 0, .1, 1) so each stationary column
// lights up just after the moving edge passes it.
function timeAtDistance(distance) {
    let low = 0;
    let high = 1;
    for (let step = 0; step < 14; step++) {
        const point = (low + high) / 2;
        if (point ** 2 * (3 - 2 * point) < distance) low = point;
        else high = point;
    }

    const point = (low + high) / 2;
    return 1.35 * (1 - point) ** 2 * point + 0.3 * (1 - point) * point ** 2 + point ** 3;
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

const patternStyles = { '--pixel-rows': rowCount };
for (let pattern = 0; pattern < wakePatternCount; pattern++) {
    patternStyles[`--wake-pattern-${pattern}`] = pixelPattern((row) => {
        const noise = grain(row, pattern, 131);
        if (noise < 0.78) return 'transparent';
        return palette[noise > 0.96 ? 5 : noise > 0.92 ? 4 : 2];
    });
}

export default function PixelCurtain() {
    return (
        <div className={styles.curtain} style={patternStyles} data-pixel-curtain="" aria-hidden="true">
            <div className={styles.wake}>
                {curtainSides.flatMap(({ side, wake }) => wake.map((style, column) => (
                    <span key={`${side}-${column}`} style={style} />
                )))}
            </div>
            {curtainSides.map(({ side, trail }) => (
                <div className={`${styles.panel} ${styles[side]}`} key={side}>
                    <div className={styles.trail}>
                        {trail.map((backgroundImage, column) => (
                            <span key={column} style={{ backgroundImage }} />
                        ))}
                    </div>
                </div>
            ))}
            <div className={styles.seam} />
        </div>
    );
}
