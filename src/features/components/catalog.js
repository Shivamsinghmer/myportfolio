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
];

export function componentPath(slug) {
    return `/components/${slug}`;
}
