import { PeaceHandSticker } from '../components/shared/site-sticker';
import { portfolioBio } from '@/lib/site-metadata';

export const heroConfig = {
    greeting: 'Shivam Singh Mer',
    primaryRole: 'Full Stack Developer',
    rotatingRoles: ['Backend Engineer', 'Founding Engineer', 'Web3 developer'],
    description: portfolioBio,
    waveEmoji: PeaceHandSticker,
};

export const personalClientConfig = {
    location: { label: 'Kanpur, India', timeZone: 'Asia/Kolkata' },
};

export const footerConfig = {
    quote: 'The disciplined mind is your best friend. The undisciplined mind is your worst enemy.',
    attribution: 'Bhagavad Gita',
    credit: 'Made by Shivam · Fueled by curiosity and a cup of chai.',
};
