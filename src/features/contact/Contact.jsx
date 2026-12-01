'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Check, Copy, ArrowUpRight, Calendar, MessageCircleMore } from 'lucide-react';
import GithubIcon from '../../components/icons/GithubIcon';
import LinkedinIcon from '../../components/icons/LinkedinIcon';
import InstagramIcon from '../../components/icons/InstagramIcon';
import GmailIcon from '../../components/icons/GmailIcon';
import FileDescriptionIcon from '../../components/icons/FileDescriptionIcon';


import { RimButton } from '../../components/ui/rim-button';

// --- ASSETS ---
// Make sure these paths match your project structure
import gitImg from "../../assets/git_ss.png";
import twitterImg from "../../assets/twitter_ss.png";
import linkedinImg from "../../assets/linkedin.png";
import TwitterXIcon from '../../components/icons/TwitterXIcon';
import calendarImg from "../../assets/meeting-ss.png";
import instagramImg from "../../assets/instagram-ss.png";
import whatsappImg from "../../assets/whatsapp.png";

const PLACEHOLDER_RESUME = "https://placehold.co/400x500/ffffff/000000/png?text=Resume+PDF";

// ----------------------------------------------------------------------
// CONFIGURATION
// ----------------------------------------------------------------------
const socialLinks = [
    {
        id: 'github',
        label: 'GitHub',
        icon: GithubIcon,
        href: 'https://github.com/Shivamsinghmer',
        type: 'image',
        preview: gitImg
    },
    {
        id: 'twitter',
        label: 'Twitter',
        icon: TwitterXIcon,
        href: 'https://twitter.com/Shivamsinghmer',
        type: 'image',
        preview: twitterImg
    },
    {
        id: 'linkedin',
        label: 'LinkedIn',
        icon: LinkedinIcon,
        href: 'https://linkedin.com/in/shivam-singh-mer02112006',
        type: 'image',
        preview: linkedinImg
    },
    {
        id: 'Instagram',
        label: 'Instagram',
        icon: InstagramIcon,
        href: 'https://instagram.com/Bratt._rex',
        type: 'image',
        preview: instagramImg
    }
];

const directLinks = [
    {
        id: 'mail',
        label: 'Email',
        icon: GmailIcon,
        href: 'mailto:mershivam02@gmail.com',
        type: 'copy',
        content: 'mershivam02@gmail.com'
    },
    {
        id: 'WhatsApp',
        label: 'WhatsApp',
        icon: MessageCircleMore,
        href: 'https://wa.me/9451201779',
        type: 'image',
        preview: whatsappImg
    },
    {
        id: 'resume',
        label: 'Resume',
        icon: FileDescriptionIcon,
        href: '/Resume.pdf',
        type: 'image',
        preview: PLACEHOLDER_RESUME
    }
];

const meetingLink = {
    id: 'meeting',
    label: 'Schedule a Call',
    icon: Calendar,
    href: 'https://cal.com/brx-labz/30min',
    type: 'image',
    preview: calendarImg
};

const SocialPill = ({ link }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [copied, setCopied] = useState(false);
    const iconRef = useRef(null);
    const copyTimer = useRef(null);
    const reduceMotion = useReducedMotion();
    const primary = link.id === 'meeting';
    const copiesEmail = link.type === 'copy';

    useEffect(() => () => window.clearTimeout(copyTimer.current), []);

    const handleAction = async (event) => {
        if (!copiesEmail || !navigator.clipboard?.writeText) return;
        event.preventDefault();
        try {
            await navigator.clipboard.writeText(link.content);
            setCopied(true);
            window.clearTimeout(copyTimer.current);
            copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
        } catch {
            window.location.href = link.href;
        }
    };

    const handlePointerEnter = (event) => {
        if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 900px)').matches) return;
        setIsHovered(true);
        if (!reduceMotion && typeof iconRef.current?.startAnimation === 'function') {
            iconRef.current.startAnimation();
        }
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        if (typeof iconRef.current?.stopAnimation === 'function') {
            iconRef.current.stopAnimation();
        }
    };

    return (
        <div
            className="relative w-fit"
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handleMouseLeave}
        >
            {/* --- TOOLTIP --- */}
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        aria-hidden="true"
                        initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
                        transition={{ duration: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 z-50 pointer-events-none"
                    >
                        {link.type === 'image' ? (
                            // IMAGE TOOLTIP
                            <div className="relative w-[240px] h-[140px] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl">
                                <img
                                    src={link.preview?.src || link.preview}
                                    alt={link.label}
                                    className="w-full h-full object-cover opacity-80"
                                />
                                {/* Gradient Overlay */}
                                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-60" />

                                {/* Link Label Overlay */}

                                <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between">
                                    <span className="text-[10px] font-semibold text-white/90 uppercase tracking-wider bg-black/50 backdrop-blur-md px-2 py-1 rounded-md border border-white/10">
                                        {link.label}
                                    </span>
                                    <ArrowUpRight size={14} className="text-white/70" />
                                </div>
                            </div>
                        ) : (
                            // TEXT TOOLTIP (Email)
                            <div className="flex items-center gap-3 py-2 px-4 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl whitespace-nowrap">
                                <div className={`p-1 rounded-md ${copied ? 'text-emerald-500' : 'text-zinc-400'}`}>
                                    {copied ? <Check size={14} /> : <Copy size={14} />}
                                </div>
                                <div className="flex flex-col text-left">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${copied ? 'text-emerald-500' : 'text-zinc-500'}`}>
                                        {copied ? 'Copied!' : 'Copy Email'}
                                    </span>
                                    <span className="text-xs font-mono text-zinc-300">
                                        {link.content}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Tooltip Arrow */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-zinc-800"></div>
                    </motion.div>

                )}
            </AnimatePresence>

            <RimButton
                as="a"
                white={!primary}
                withArrow={primary}
                className={primary ? 'contact-primary' : 'contact-secondary'}
                data-copy-email={copiesEmail || undefined}
                href={link.href}
                target={link.type === 'copy' ? undefined : "_blank"}
                rel="noopener noreferrer"
                onClick={handleAction}
            >
                <link.icon ref={iconRef} size={18} strokeWidth={2} aria-hidden="true" />
                {copied ? 'Copied' : link.label}
            </RimButton>
            {copiesEmail && <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>}
        </div>
    );
};


const Contact = () => (
    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24 text-foreground">
        <div className="grid items-end gap-5 pb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6 sm:pb-8">
            <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.18em] text-muted-foreground">Contact</p>
                <h2 id="contact-heading" className="font-instrument text-[clamp(2.4rem,5.8vw,3.75rem)] leading-[.98] tracking-tight italic">
                    Have a project in mind?
                    <span className="mt-1 block">Let’s talk.</span>
                </h2>
            </div>
            <SocialPill link={meetingLink} />
        </div>

        <div className="grid gap-5 border-t border-(--frame-line) pt-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-6 md:pt-6">
            <div className="min-w-0">
                <h3 className="mb-2.5 text-xs font-medium text-muted-foreground">Social links</h3>
                <div className="grid w-fit grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-wrap sm:gap-2">
                    {socialLinks.map((link) => <SocialPill key={link.id} link={link} />)}
                </div>
            </div>
            <div>
                <h3 className="mb-2.5 text-xs font-medium text-muted-foreground">Contact and résumé</h3>
                <div className="flex flex-wrap gap-2">
                    {directLinks.map((link) => <SocialPill key={link.id} link={link} />)}
                </div>
            </div>
        </div>
    </section>
);

export default Contact;
