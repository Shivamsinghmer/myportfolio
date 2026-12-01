export const sampleActivity = Array.from({ length: 364 }, (_, index) => {
    const date = new Date(Date.UTC(2025, 0, 5 + index)).toISOString().slice(0, 10);
    const count = ((index * 13 + Math.floor(index / 7) * 17) % 19) % 11;
    return { date, count, level: Math.min(4, Math.ceil(count / 3)) };
});
