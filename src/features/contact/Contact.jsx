'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Github, Twitter, Linkedin, Mail, FileText, Check, Copy, ExternalLink, ArrowUpRight, Instagram, Calendar, MessageCircleMore } from 'lucide-react';
import GithubIcon from '../../components/icons/GithubIcon';
import TwitterIcon from '../../components/icons/TwitterIcon';
import LinkedinIcon from '../../components/icons/LinkedinIcon';
import InstagramIcon from '../../components/icons/InstagramIcon';
import GmailIcon from '../../components/icons/GmailIcon';
import FileDescriptionIcon from '../../components/icons/FileDescriptionIcon';


import SectionHeading from '../../components/ui/SectionHeading';
import { RimButton } from '../../components/ui/rim-button';
import { ShimmeringText } from '../../components/ui/ShimmeringText';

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
    },
    {
        id: 'mail',
        label: 'Email',
        icon: GmailIcon,
        href: 'mailto:mershivam02@gmail.com',
        type: 'copy',
        content: 'mershivam02@gmail.com'
    }
];

const meetingLinks = [
    {
        id: 'meeting',
        label: 'Schedule a Call',
        icon: Calendar,
        href: 'https://cal.com/brx-labz/30min',
        type: 'image',
        preview: calendarImg
    }
];

const resumeLinks = [
    {
        id: 'resume',
        label: 'Resume',
        icon: FileDescriptionIcon,
        href: '/Resume.pdf',
        type: 'image',
        preview: PLACEHOLDER_RESUME
    }
];

const texting = [
    {
        id: 'WhatsApp',
        label: 'WhatsApp',
        icon: MessageCircleMore,
        href: 'https://wa.me/9451201779',
        type: 'image',
        preview: whatsappImg
    }
]

const SocialPill = ({ link }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [copied, setCopied] = useState(false);
    const iconRef = React.useRef(null);

    const handleAction = (e) => {
        if (link.type === 'copy') {
            e.preventDefault();
            navigator.clipboard.writeText(link.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleMouseEnter = () => {
        setIsHovered(true);
        if (typeof iconRef.current?.startAnimation === 'function') {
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
            className="relative inline-block"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {/* --- TOOLTIP --- */}
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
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
                                        {link.label} Profile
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
                white={link.id !== 'meeting'}
                withArrow={link.id === 'meeting'}
                href={link.href}
                target={link.type === 'copy' ? undefined : "_blank"}
                rel="noopener noreferrer"
                onClick={handleAction}
            >
                <link.icon ref={iconRef} size={18} strokeWidth={2} aria-hidden="true" />
                {link.label}
            </RimButton>
        </div>
    );
};


const Contact = () => {
    return (
        <motion.section
            id="contact"
            className="scroll-mt-24"
            variants={{
                hidden: { opacity: 0, y: 40, filter: 'blur(10px)' },
                visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: "easeOut" } }
            }}
        >
            <div className="container mx-auto px-4 max-w-4xl">
                <SectionHeading>Contact</SectionHeading>

                <div className="flex flex-col items-start gap-12 mt-8">
                    <div className="space-y-4 max-w-2xl">
                        <h2 className="text-4xl md:text-5xl font-instrument italic font-normal text-gray-900 dark:text-white tracking-tight leading-tight transition-colors">
                            Have a project in mind? <br />
                            <ShimmeringText text="Let’s talk." className="font-instrument italic font-normal text-gray-900 dark:text-white inline-block" />
                        </h2>
                    </div>

                    <div className="w-full space-y-10">
                        {/* 1. Social Links */}
                        <div className="space-y-4">
                            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-400 block ml-1">
                                Social Links
                            </span>
                            <div className="flex flex-wrap items-center gap-3">
                                {socialLinks.map((link) => (
                                    <SocialPill key={link.id} link={link} />
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                            {/* 2. Meeting */}
                            <div className="space-y-4">
                                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-400 block ml-1">
                                    Book a call
                                </span>
                                <div className="flex flex-wrap items-center gap-3">
                                    {meetingLinks.map((link) => (
                                        <SocialPill key={link.id} link={link} />
                                    ))}
                                </div>
                            </div>

                            {/* 3. Resume */}
                            <div className="space-y-4">
                                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-400 block ml-1">
                                    Resume
                                </span>
                                <div className="flex flex-wrap items-center gap-3">
                                    {resumeLinks.map((link) => (
                                        <SocialPill key={link.id} link={link} />
                                    ))}
                                </div>
                            </div>
                            {/* 4. Texting */}
                            <div className="space-y-4">
                                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-400 block ml-1">
                                    Texting
                                </span>
                                <div className="flex flex-wrap items-center gap-3">
                                    {texting.map((link) => (
                                        <SocialPill key={link.id} link={link} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.section>
    );
};

export default Contact;
