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
        sourceFiles: ['PixelCurtain.jsx', 'pixel-curtain.module.css'],
        usage: "import PixelCurtain from './PixelCurtain';\n\nexport default function Page() {\n    return (\n        <>\n            <PixelCurtain />\n            <main>Page content</main>\n        </>\n    );\n}",
        notes: ['Mount the curtain once near the top of the page. It plays on mount and respects the visitor’s reduced-motion preference.'],
        props: [{ name: 'contained', type: 'boolean', defaultValue: 'false', description: 'Set to true to confine the animation to a positioned parent. The default covers the viewport.' }],
    },
];

export function componentPath(slug) {
    return `/components/${slug}`;
}
