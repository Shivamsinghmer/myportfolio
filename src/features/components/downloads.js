const akoderLicense = {
    name: 'akoder-LICENSE.txt',
    label: 'Upstream license',
    source: 'src/vendor/akoder/LICENSE',
    type: 'text/plain; charset=utf-8',
};

export const componentDownloads = {
    'profile-switcher': [
        { name: 'pfp1.webp', label: 'First portrait', source: 'public/pfp1.webp', type: 'image/webp' },
        { name: 'pfp2.webp', label: 'Second portrait', source: 'public/pfp2.webp', type: 'image/webp' },
        { name: 'avatar-glitch.wav', label: 'Portrait switch sound', source: 'public/avatar-glitch.wav', type: 'audio/wav' },
    ],
    'project-card': [
        { name: 'knorvex.png', label: 'Knorvex screenshot', source: 'src/assets/knorvex.png', type: 'image/png' },
        { name: 'blue-ripples.webp', label: 'Project hover backdrop', source: 'public/project-hover/blue-ripples.webp', type: 'image/webp' },
    ],
    'dither-background': [akoderLicense],
    'github-stats': [
        { name: 'github-activity.json', label: 'Sample contribution data', type: 'application/json' },
    ],
    'dither-globe': [
        { name: 'footer-earth-land.json', label: 'Globe land polygons', source: 'src/vendor/akoder/components/landing/footer-earth-land.json', type: 'application/json' },
        akoderLicense,
    ],
    'hover-button': [
        { name: 'linkedin.png', label: 'LinkedIn preview screenshot', source: 'src/assets/linkedin.png', type: 'image/png' },
    ],
};
