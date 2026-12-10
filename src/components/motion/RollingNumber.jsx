const digits = '0123456789'.split('');

export default function RollingNumber({ value, columns, alignStart = false }) {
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
