const lanes = [
    { length: 4, delay: 108, distance: 39 },
    { length: 7, delay: 57, distance: 45 },
    { length: 10, delay: 0, distance: 50 },
    { length: 8, delay: 27, distance: 47 },
    { length: 5, delay: 83, distance: 42 },
    { length: 3, delay: 125, distance: 36 },
];

export default function PixelEntrance() {
    return (
        <div className="hero-pixels" aria-hidden="true">
            {['left', 'right'].map((edge) => (
                <div className={`hero-pixels__edge hero-pixels__edge--${edge}`} key={edge}>
                    {lanes.map(({ length, delay, distance }, lane) => (
                        <div
                            className="hero-pixels__lane"
                            key={lane}
                            style={{ '--delay': `${delay}ms`, '--distance': `${distance}vw` }}
                        >
                            {Array.from({ length }, (_, index) => (
                                <span key={index} style={{ opacity: (index + 1) / length }} />
                            ))}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}
