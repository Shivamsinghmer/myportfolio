import { additionalComponents } from './additional-components';

export const componentCatalog = [
    {
        slug: 'pixel-curtain',
        title: 'Pixel curtain',
        category: 'Motion',
        poster: 'Welcome in.',
        description: 'A center-out entrance with a white seam and a fading trail of pixels.',
        featured: true,
        registryItem: 'pixel-curtain',
        sourceDirectory: 'pixel-curtain',
        sourceFiles: ['PixelCurtain.jsx'],
        usage: "import PixelCurtain from './PixelCurtain';\n\nexport default function Page() {\n    return (\n        <>\n            <PixelCurtain speed={1.2} pixelSize={2} trailDuration={550} />\n            <main>Page content</main>\n        </>\n    );\n}",
        notes: ['Mount the curtain once near the top of the page. Adjust the controls in the preview, then copy the values into your component. The entrance respects reduced motion.'],
        props: [
            { name: 'contained', type: 'boolean', defaultValue: 'false', description: 'Confine the animation to a positioned parent.' },
            { name: 'speed', type: 'number', defaultValue: '1', description: 'Playback rate. Values above 1 open faster.' },
            { name: 'duration', type: 'number', defaultValue: '920', description: 'Panel travel time in milliseconds before speed is applied.' },
            { name: 'pixelSize', type: 'number', defaultValue: 'responsive', description: 'Size of each pixel in pixels. Omit for responsive sizing.' },
            { name: 'trailDuration', type: 'number', defaultValue: '400', description: 'How long the fading pixel trail remains, in milliseconds.' },
        ],
    },
    {
        slug: 'profile-switcher',
        title: 'Profile switcher',
        category: 'Motion + sound',
        poster: 'Wake me up…',
        description: 'Switch between two portraits with a quick glitch transition and an optional sound cue.',
        featured: true,
        registryItem: 'profile-switcher',
        sourceDirectory: 'profile-switcher',
        sourceFiles: ['ProfileSwitcher.jsx'],
        usage: "import ProfileSwitcher from '@/components/ui/profile-switcher/ProfileSwitcher';\n\nconst portraits = [\n    { src: '/pfp1.webp', alt: 'Sleeping portrait', message: 'Wake me up…' },\n    { src: '/pfp2.webp', alt: 'Awake portrait', message: 'Back to sleep?' },\n];\n\nexport default function Profile() {\n    return <ProfileSwitcher portraits={portraits} soundSrc=\"/avatar-glitch.wav\" />;\n}",
        notes: [
            'Use in a Next.js project with React 19 and Tailwind CSS v4. Save the example downloads in public/ or pass paths to your own portraits. For manual installation, install framer-motion and lucide-react.',
            'Pass soundSrc with an audio file path to enable the sound toggle.',
            'The glitch transition respects reduced-motion preferences.',
        ],
        props: [
            { name: 'portraits', type: 'Array<{ src, alt?, message? }>', defaultValue: '[]', description: 'Portraits to cycle through. Pass at least two to enable switching.' },
            { name: 'soundSrc', type: 'string', defaultValue: 'undefined', description: 'Optional sound file to play when the portrait changes.' },
            { name: 'soundControls', type: 'object', defaultValue: 'undefined', description: 'Optional shared audio settings with enabled, setEnabled, play, and an optional prepare callback.' },
            { name: 'profileAlt', type: 'string', defaultValue: 'Profile portrait', description: 'Accessible label for the active portrait.' },
            { name: 'className', type: 'string', defaultValue: '""', description: 'Additional class names for the control group.' },
        ],
    },
    ...additionalComponents,
];

export function componentPath(slug) {
    return `/components/${slug}`;
}
