const prop = (name, type, defaultValue, description) => ({ name, type, defaultValue, description });

export const additionalComponents = [
    {
        slug: 'project-card',
        title: 'Project card',
        category: 'Showcase',
        poster: 'Knorvex',
        description: 'A project screenshot framed in browser chrome, with a hover backdrop, links, and technology tags.',
        featured: true,
        usage: `import ProjectShowcaseCard from '@/components/ui/ProjectShowcaseCard';

<ProjectShowcaseCard
    title="Knorvex"
    role="Full Stack Developer"
    description="Trade skills with other learners using AI matching and SkillCoins."
    image="/knorvex.png"
    hoverImage="/blue-ripples.webp"
    address="knorvex-ai.vercel.app"
    liveUrl="https://knorvex-ai.vercel.app/"
    sourceUrl="https://github.com/Shivamsinghmer/knorvex"
    technologies={[{ name: 'Next.js' }]}
/>`,
        notes: ['Save the provided images in public/ to run the example, or supply your own screenshot and backdrop. The live demo and source buttons appear when their URLs are provided.'],
        props: [
            prop('title', 'string', 'required', 'Project name and screenshot label.'),
            prop('image / hoverImage', 'string', 'undefined', 'Screenshot and optional background image paths.'),
            prop('role / description / address', 'string', 'undefined', 'Project details and the label in the browser chrome.'),
            prop('liveUrl / sourceUrl', 'string', 'undefined', 'Optional destinations for the live and source buttons.'),
            prop('technologies', 'Array<{ name, icon? }>', '[]', 'Technology names and optional icon URLs.'),
        ],
    },
    {
        slug: 'magnetic-dock',
        title: 'Magnetic dock',
        category: 'Navigation',
        poster: 'Portfolio dock',
        description: 'A dock with pointer magnification, focus labels, and a moving active indicator.',
        featured: true,
        usage: `import { MagneticDock } from '@/components/ui/magnetic-dock';
import { House, FolderOpen } from 'lucide-react';

<MagneticDock items={[
    { id: 'home', label: 'Home', icon: <House />, href: '/', isActive: true },
    { id: 'work', label: 'Projects', icon: <FolderOpen />, href: '/projects' },
]} />`,
        notes: ['The dock stays in its container. Apply fixed positioning to its wrapper for a site-wide dock. Set isActive on the current item. The example uses Lucide icons.'],
        props: [
            prop('items', 'DockItemData[]', 'required', 'Provide an id, label, icon or image, and an href or onClick handler.'),
            prop('iconSize / maxScale / magneticDistance', 'number', '56 / 1.5 / 150', 'Adjust each tile’s size and magnification.'),
            prop('position / variant', 'string', 'bottom / glass', 'Set the edge that tiles grow from and the dock surface.'),
        ],
    },
    {
        slug: 'timeline-dropdown',
        title: 'Timeline dropdown',
        category: 'Disclosure',
        poster: 'Work timeline',
        description: 'An experience timeline with expandable entries, dates, and skill badges.',
        usage: `import TimelineAccordion from '@/components/ui/TimelineAccordion';

<TimelineAccordion entries={[
    {
        id: 'studio',
        title: 'Design studio',
        subtitle: 'Frontend engineer',
        date: '2025 – Present',
        description: 'Built and maintained the product UI.',
        skills: 'React • Tailwind CSS',
    },
]} />`,
        notes: ['The timeline opens one entry at a time. Use onToggle to connect optional audio or analytics in a client component.'],
        props: [
            prop('entries', 'array', 'required', 'Entries accept id, title, subtitle, date, description, optional grade, and optional bullet-separated skills.'),
            prop('entranceReady', 'boolean', 'true', 'Controls when the entry reveal can start.'),
            prop('onToggle', 'function', 'undefined', 'Receives the new expanded state and entry after a click.'),
        ],
    },
    {
        slug: 'dither-background',
        title: 'Dither background',
        category: 'Canvas',
        poster: 'Pixel waves',
        description: 'A dithered canvas wave with a pointer response and configurable pixel size.',
        usage: `import { HeroFluidDither } from '@/components/ui/hero-fluid-dither';

<div className="relative h-56">
    <HeroFluidDither pixelSize={4} />
</div>`,
        notes: ['Give the canvas container a height. Override --hero-wave-stop-1 through --hero-wave-stop-5 with space-separated RGB channels to change colors. Offscreen and reduced-motion behavior is built in.'],
        props: [
            prop('pixelSize', 'number', '3', 'Size of each canvas pixel in CSS pixels.'),
            prop('className', 'string', 'block h-full w-full', 'Canvas layout classes.'),
            prop('entranceReady', 'boolean', 'true', 'Gate the reveal when coordinating a page entrance.'),
        ],
    },
    {
        slug: 'github-stats',
        title: 'GitHub stats',
        category: 'Data display',
        poster: 'Contribution activity',
        description: 'A contribution heatmap with totals, a color scale, and per-day counts.',
        usage: `import GitHubStats from '@/components/ui/GitHubStats';

<GitHubStats activity={[
    { date: '2025-01-05', count: 0, level: 0 },
    { date: '2025-01-06', count: 3, level: 2 },
]} />`,
        notes: ['Download the sample JSON to try a full calendar. For live data, fetch contributions on your server and pass the results as activity. Keep GitHub credentials on the server. The calendar scrolls horizontally on narrow screens.'],
        props: [
            prop('activity', 'Array<{ date, count, level }>', 'required', 'Daily entries with ISO dates and intensity levels from 0 to 4.'),
            prop('total', 'number', 'sum of counts', 'Optional total supplied by your data source.'),
            prop('label', 'string', 'GitHub contributions', 'Accessible title for the section and calendar.'),
        ],
    },
    {
        slug: 'dither-globe',
        title: 'Dither globe',
        category: 'Canvas',
        poster: 'Earth from orbit',
        description: 'A rotating dithered Earth with an orbiting satellite and a reduced motion pose.',
        usage: `import { FooterEarth } from '@/components/ui/footer-earth';

<div className="relative h-56 overflow-hidden">
    <FooterEarth pixelSize={3} orbitDuration={32000} />
</div>`,
        notes: ['Use a positioned container with an explicit height. Keep the included land polygons JSON next to the component. Override the --footer-earth-* color variables to customize the palette.'],
        props: [
            prop('pixelSize', 'number', '2', 'Canvas pixel size. Increase it to reduce canvas work.'),
            prop('orbitDuration', 'number', '32000', 'Satellite orbit duration in milliseconds.'),
        ],
    },
    {
        slug: 'hover-button',
        title: 'Hover preview button',
        category: 'Links',
        poster: 'Destination preview',
        description: 'A link button that reveals a screenshot on hover or keyboard focus.',
        usage: `import HoverPreviewButton from '@/components/ui/HoverPreviewButton';

<HoverPreviewButton
    href="https://example.com"
    label="View profile"
    image="/linkedin.png"
    external
/>`,
        notes: ['Save the downloaded screenshot in public/ or supply your own. Place the button where there is room above it for the preview.'],
        props: [
            prop('href / label', 'string', 'required', 'Link destination and visible link text.'),
            prop('image', 'string', 'undefined', 'Optional screenshot shown above the link.'),
            prop('icon / external', 'ReactNode / boolean', 'undefined / false', 'Optional icon and new-tab behavior.'),
        ],
    },
    {
        slug: 'rim-button',
        title: 'Rim button',
        category: 'Controls',
        poster: 'See all projects',
        description: 'A metallic rim button with blue and white finishes and an optional animated arrow.',
        usage: `import { RimButton, RimLink } from '@/components/ui/rim-button';

<RimLink href="/projects" withArrow>See all projects</RimLink>
<RimButton white type="submit">Save</RimButton>`,
        notes: ['RimButton renders a native button by default. Use RimLink for an internal Next.js route. Set --dh-accent and --dh-on-accent to customize the blue finish.'],
        props: [
            prop('as', 'element type', 'button', 'Render another element while passing through its props.'),
            prop('white / withArrow', 'boolean', 'false', 'Choose the white finish or show the trailing arrow.'),
            prop('className', 'string', 'undefined', 'Additional classes for the control.'),
        ],
    },
].map((component) => ({ ...component, registryItem: component.slug }));
