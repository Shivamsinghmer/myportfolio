'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import Navbar from './Navbar/Navbar';
import SmoothScroll from '../ui/SmoothScroll';
import Contact from '../../features/contact/Contact';
import Footer from './Footer/Footer';
import { FrameGutters } from '../../vendor/akoder/components/shared/frame-gutters';
import { useCurtainReady } from './CurtainReady';
import { useSensoryUI } from '../ui/sensory-ui/config/provider';

const ClientLayout = ({ children }) => {
    const home = usePathname() === '/';
    const entranceReady = useCurtainReady();
    const { enabled: soundEnabled, playSound } = useSensoryUI();

    useEffect(() => {
        if (!entranceReady || !soundEnabled) return;

        function playBackgroundSound(event) {
            if (event.defaultPrevented || event.detail !== 1 || event.button !== 0 ||
                event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const target = event.target;
            if (!(target instanceof Element) ||
                target.closest('a, button, input, textarea, select, label, summary, audio, video, [contenteditable], [role="button"], [role="link"], [tabindex]') ||
                window.getSelection()?.isCollapsed === false) return;
            void playSound('interaction.subtle', { volume: 0.55 });
        }

        document.addEventListener('click', playBackgroundSound);
        return () => document.removeEventListener('click', playBackgroundSound);
    }, [entranceReady, playSound, soundEnabled]);

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.3 }
        }
    };

    return (
        <div className="site-frame group/site" data-site-entrance={entranceReady ? 'ready' : 'waiting'}>
            <noscript>
                <style>{'.site-frame[data-site-entrance], [data-timeline-row] { opacity: 1 !important; transform: none !important; }'}</style>
            </noscript>
            <FrameGutters />
            <SmoothScroll />
            <div className="site-navigation-dock motion-safe:group-data-[site-entrance=ready]/site:animate-[dock-enter_460ms_cubic-bezier(.22,1,.36,1)_140ms_backwards] motion-safe:[@media(scripting:enabled)]:group-data-[site-entrance=waiting]/site:invisible">
                <Navbar />
            </div>
            <div className={`font-inter selection:bg-gray-900 selection:text-white ${home ? 'text-foreground' : 'text-gray-600 dark:text-gray-400'}`}>
                <div className={`relative z-10 w-full ${home ? '' : 'px-4 sm:px-6'}`}>
                    <motion.div
                        initial="hidden"
                        whileInView={entranceReady ? 'visible' : undefined}
                        viewport={{ once: true }}
                        variants={{
                            visible: { transition: { staggerChildren: 0.1 } }
                        }}
                    >
                        {children}
                    </motion.div>
                </div>
            </div>

            <motion.div
                initial="hidden"
                animate={entranceReady ? 'visible' : 'hidden'}
                variants={containerVariants}
            >

                <motion.div
                    className="frame-panel"
                    initial="hidden"
                    whileInView={entranceReady ? 'visible' : undefined}
                    viewport={{ once: true, margin: "-100px" }}
                    variants={itemVariants}
                >
                    <Contact />
                </motion.div>

                <Footer />
            </motion.div>
        </div>
    );
};

export default ClientLayout;
