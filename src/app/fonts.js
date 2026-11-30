import { Inter, Instrument_Serif } from 'next/font/google';

// Optimize font loading with Next.js
export const inter = Inter({
    subsets: ['latin'],
    weight: ['300', '400', '500', '600', '700'],
    variable: '--font-inter',
    display: 'swap',
    preload: true,
    adjustFontFallback: true,
});

export const instrumentSerif = Instrument_Serif({
    subsets: ['latin'],
    weight: ['400'],
    style: ['normal', 'italic'],
    variable: '--font-instrument',
    display: 'swap',
    preload: true,
    adjustFontFallback: true,
});
