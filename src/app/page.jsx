'use client';

import dynamic from 'next/dynamic';

// --- Components ---
import Header from '../components/features/header/Header';
import { SectionRail } from '../components/akoder/components/section-rail';
import Projects from '../components/features/projects/Projects';
import Education from '../components/features/education/Education';
import Experience from '../components/features/experience/Experience';

const sections = [
    ['hero', 'Home'],
    ['experience', 'Experience'],
    ['work', 'Projects'],
    ['education', 'Education'],
    ['stack', 'Tech stack'],
    ['activity', 'GitHub activity'],
    ['contact', 'Contact'],
].map(([id, label]) => ({ id, label }));

// Dynamically import ALL heavy components to reduce initial bundle
const GitHubSection = dynamic(() => import('../components/features/github/GitHubSection'), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center min-h-100">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100" />
        </div>
    )
});

const TechStack = dynamic(() => import('../components/features/home/TechStack'), {
    ssr: false,
});

export default function Home() {
    return (
        <main className="mx-auto max-w-5xl">
            <SectionRail items={sections} />
            <Header />
            <div className="frame-panel" id="experience"><Experience /></div>
            <div className="frame-panel" id="work"><Projects /></div>
            <div className="frame-panel" id="education"><Education /></div>
            <div className="frame-panel" id="stack"><TechStack /></div>
            <div className="frame-panel" id="activity"><GitHubSection /></div>
        </main>
    );
}
