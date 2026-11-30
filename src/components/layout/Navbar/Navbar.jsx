'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Github, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { socialLinks } from '../../../data/portfolioData';
import { PortfolioSticker } from '../../akoder/components/shared/portfolio-sticker';
import { MagneticDock } from '../../ui/magnetic-dock';
import Logo from '../../ui/Logo';
import { scrollToSection } from '../../ui/SmoothScroll';

const sections = [
    { id: 'experience', label: 'Experience', sticker: 'nav-home' },
    { id: 'work', label: 'Work', sticker: 'nav-components' },
    { id: 'contact', label: 'Contact', sticker: 'nav-testimonials' },
];

function isPlainClick(event) {
    return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export default function Navbar() {
    const pathname = usePathname();
    const { toggleTheme } = useTheme();
    const [hash, setHash] = useState('');
    const pendingSection = useRef(null);

    useEffect(() => {
        const syncHash = () => setHash(window.location.hash);
        syncHash();
        let frame;
        if (pathname === '/' && pendingSection.current) {
            const section = document.getElementById(pendingSection.current);
            pendingSection.current = null;
            if (section) frame = window.requestAnimationFrame(() => scrollToSection(section));
        }
        window.addEventListener('hashchange', syncHash);
        window.addEventListener('popstate', syncHash);
        return () => {
            window.removeEventListener('hashchange', syncHash);
            window.removeEventListener('popstate', syncHash);
            window.cancelAnimationFrame(frame);
        };
    }, [pathname]);

    const goToSection = (id) => (event) => {
        if (!isPlainClick(event)) return;
        if (pathname !== '/') {
            pendingSection.current = id;
            return;
        }

        const section = document.getElementById(id);
        if (!section) return;

        event.preventDefault();
        const nextHash = `#${id}`;
        if (window.location.hash !== nextHash) window.history.pushState(null, '', nextHash);
        setHash(nextHash);
        scrollToSection(section);
    };

    function goHome(event) {
        if (pathname !== '/' || !isPlainClick(event)) return;
        event.preventDefault();
        if (window.location.hash) window.history.pushState(null, '', '/');
        scrollToSection();
        setHash('');
    }

    const items = [
        {
            id: 'home',
            label: 'Home',
            href: '/',
            icon: <Logo className="size-5/6 object-contain" />,
            isActive: pathname === '/' && (!hash || hash === '#hero'),
            onClick: goHome,
        },
        ...sections.map(({ id, label, sticker }) => ({
            id,
            label,
            href: `/#${id}`,
            scroll: false,
            icon: <PortfolioSticker name={sticker} size={24} className="size-full object-contain" />,
            isActive: (pathname === '/' && hash === `#${id}`) || (id === 'work' && pathname === '/projects'),
            onClick: goToSection(id),
        })),
        { id: 'github', label: 'GitHub', href: socialLinks.github, icon: <Github className="size-full" /> },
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
