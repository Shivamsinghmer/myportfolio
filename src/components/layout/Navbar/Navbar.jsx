'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Github, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { socialLinks } from '@/data/social-links';
import { PortfolioSticker } from '../../../vendor/akoder/components/shared/portfolio-sticker';
import { MagneticDock } from '../../ui/magnetic-dock';
import { useSensoryUI } from '../../ui/sensory-ui/config/provider';
import Logo from '../../ui/Logo';
import { scrollToSection } from '@/lib/scroll-to-section';

const sections = [
    { id: 'experience', label: 'Experience', sticker: 'nav-home' },
    { id: 'work', label: 'Work', sticker: 'nav-components' },
    { id: 'contact', label: 'Contact', sticker: 'nav-testimonials' },
];
const dockSections = ['hero', 'experience', 'work', 'component-library', 'contact'];

function isPlainClick(event) {
    return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export default function Navbar() {
    const pathname = usePathname();
    const { toggleTheme } = useTheme();
    const { playSound } = useSensoryUI();
    const [activeSection, setActiveSection] = useState('hero');
    const pendingSection = useRef(null);

    useEffect(() => {
        if (pathname !== '/') return;

        let navigationFrame;
        if (pendingSection.current) {
            const section = document.getElementById(pendingSection.current);
            pendingSection.current = null;
            if (section) navigationFrame = window.requestAnimationFrame(() => scrollToSection(section));
        }

        // Each dock item covers the page up to the next dock destination.
        const targets = dockSections.map((id) => document.getElementById(id)).filter(Boolean);
        let positions = [];
        let needsMeasure = true;
        let frame;

        const track = () => {
            frame = undefined;
            const scrollTop = window.scrollY;
            if (needsMeasure) {
                positions = targets.map((target) => target.getBoundingClientRect().top + scrollTop);
                needsMeasure = false;
            }

            // Allow for anchor scroll margins and the section's entrance translate.
            const activationLine = scrollTop + Math.min(160, window.innerHeight / 2);
            const currentIndex = positions.findLastIndex((top) => top <= activationLine);
            setActiveSection(targets[currentIndex]?.id ?? 'hero');
        };
        const scheduleTrack = () => {
            if (frame === undefined) frame = window.requestAnimationFrame(track);
        };
        const scheduleMeasure = () => {
            needsMeasure = true;
            scheduleTrack();
        };

        const observer = new ResizeObserver(scheduleMeasure);
        observer.observe(document.querySelector('.site-frame') ?? document.body);
        for (const target of targets) observer.observe(target);
        window.addEventListener('scroll', scheduleTrack, { passive: true });
        window.addEventListener('resize', scheduleMeasure);
        window.addEventListener('pageshow', scheduleMeasure);
        scheduleTrack();

        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', scheduleTrack);
            window.removeEventListener('resize', scheduleMeasure);
            window.removeEventListener('pageshow', scheduleMeasure);
            if (frame !== undefined) window.cancelAnimationFrame(frame);
            if (navigationFrame !== undefined) window.cancelAnimationFrame(navigationFrame);
        };
    }, [pathname]);

    const goToSection = (id) => (event) => {
        if (!isPlainClick(event)) return;
        void playSound('navigation.tab');
        if (pathname !== '/') {
            pendingSection.current = id;
            return;
        }

        const section = document.getElementById(id);
        if (!section) return;

        event.preventDefault();
        const nextHash = `#${id}`;
        if (window.location.hash !== nextHash) window.history.pushState(null, '', nextHash);
        scrollToSection(section);
    };

    function goHome(event) {
        if (!isPlainClick(event)) return;
        void playSound('navigation.backward');
        if (pathname !== '/') return;
        event.preventDefault();
        if (window.location.hash) window.history.pushState(null, '', '/');
        scrollToSection();
    }

    const items = [
        {
            id: 'home',
            label: 'Home',
            href: '/',
            icon: <Logo className="size-5/6 object-contain" />,
            isActive: pathname === '/' && activeSection === 'hero',
            onClick: goHome,
        },
        ...sections.map(({ id, label, sticker }) => ({
            id,
            label,
            href: `/#${id}`,
            scroll: false,
            icon: <PortfolioSticker name={sticker} size={24} className="size-full object-contain" />,
            isActive: (pathname === '/' && activeSection === id) || (id === 'work' && pathname === '/projects'),
            onClick: goToSection(id),
        })),
        {
            id: 'components',
            label: 'Components',
            href: '/components',
            icon: <Image src="/illustrations/components.svg" alt="" width={26} height={26} className="size-full object-contain" unoptimized />,
            isActive: pathname === '/components' || pathname.startsWith('/components/') ||
                (pathname === '/' && activeSection === 'component-library'),
            onClick: (event) => {
                if (isPlainClick(event)) void playSound('navigation.tab');
            },
        },
        { id: 'github', label: 'GitHub', href: socialLinks.github, newTab: true, icon: <Github className="size-full" /> },
        {
            id: 'theme',
            label: 'Toggle theme',
            icon: <><Sun className="size-full dark:hidden" /><Moon className="hidden size-full dark:block" /></>,
            onClick: toggleTheme,
        },
    ];

    return (
        <header>
            <nav aria-label="Site navigation">
                <MagneticDock
                    items={items}
                    position="bottom"
                    iconSize={42}
                    maxScale={1.35}
                    magneticDistance={84}
                />
            </nav>
        </header>
    );
}
