'use client';

import { useEffect, useRef } from 'react';

const dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export default function PixelCanopy() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        let width = 0;
        let height = 0;
        let frame = 0;
        let lastPaint = 0;
        let pointer = { x: -200, lift: 0 };
        let inView = false;

        function draw(now) {
            const time = preference.matches ? 0 : now / 1400;
            context.clearRect(0, 0, width, height);
            for (let x = 0; x < width; x += 1) {
                const wave = 9 + 4 * Math.sin(x / 9 + time) + 2 * Math.sin(x / 4 - time);
                const bump = Math.max(0, 1 - Math.abs(x - pointer.x) / 14) * pointer.lift;
                for (let y = 0; y < height; y += 1) {
                    const density = (wave + bump - y) / 10;
                    if (density <= (dither[(y % 4) * 4 + x % 4] + 0.5) / 16) continue;
                    context.fillStyle = y >= wave + bump - 4 && (x + y) % 7 === 0 ? '#f19f58' : '#5298ff';
                    context.globalAlpha = Math.min(0.72, 0.2 + density * 0.48);
                    context.fillRect(x, y, 1, 1);
                }
            }
        }

        function tick(now) {
            if (now - lastPaint > 52) {
                draw(now);
                lastPaint = now;
            }
            frame = requestAnimationFrame(tick);
        }

        function updateAnimation() {
            cancelAnimationFrame(frame);
            draw(performance.now());
            if (inView && !preference.matches) frame = requestAnimationFrame(tick);
        }

        const resize = new ResizeObserver(([entry]) => {
            width = Math.max(1, Math.ceil(entry.contentRect.width / 5));
            height = Math.max(1, Math.ceil(entry.contentRect.height / 5));
            canvas.width = width;
            canvas.height = height;
            draw(performance.now());
        });
        const visibility = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            updateAnimation();
        });
        function move(event) {
            if (preference.matches || event.pointerType !== 'mouse') return;
            const rect = canvas.getBoundingClientRect();
            pointer = { x: (event.clientX - rect.left) * width / rect.width, lift: 5 };
        }
        function leave() { pointer = { x: -200, lift: 0 }; }

        resize.observe(canvas);
        visibility.observe(canvas);
        canvas.addEventListener('pointermove', move);
        canvas.addEventListener('pointerleave', leave);
        preference.addEventListener('change', updateAnimation);

        return () => {
            resize.disconnect();
            visibility.disconnect();
            cancelAnimationFrame(frame);
            canvas.removeEventListener('pointermove', move);
            canvas.removeEventListener('pointerleave', leave);
            preference.removeEventListener('change', updateAnimation);
        };
    }, []);

    return <canvas className="pixel-canopy" ref={canvasRef} aria-hidden="true" />;
}
