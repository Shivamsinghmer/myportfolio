// --- Components ---
import Header from '../features/header/Header';
import { SectionRail } from '../vendor/akoder/components/section-rail';
import Projects from '../features/projects/Projects';
import Education from '../features/education/Education';
import Experience from '../features/experience/Experience';
import DeferredHomeSection from '../features/home/DeferredHomeSection';
import TechStack from '../features/home/TechStack';
import FeaturedComponents from '../features/components/FeaturedComponents';
import VisitorsSection from '../features/visitors/VisitorsSection';
import JsonLd from '../components/layout/JsonLd';
import { socialLinks } from '@/data/social-links';
import { homepageDescription, homepageTitle, pageMetadata, personId, portfolioBio, siteName, siteOrigin } from '../lib/site-metadata';

export const metadata = pageMetadata({
    path: '/',
    title: { absolute: homepageTitle },
    socialTitle: homepageTitle,
    description: homepageDescription,
    image: '/social/portfolio-temple-d0d977b2.png',
    imageAlt: 'A temple at dusk above Shivam Singh Mer’s name and portrait. Full Stack Developer in Kanpur, India.',
});

const profileData = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'WebSite',
            '@id': `${siteOrigin}/#website`,
            url: `${siteOrigin}/`,
            name: siteName,
            publisher: { '@id': personId },
        },
        {
            '@type': 'ProfilePage',
            '@id': `${siteOrigin}/#profile`,
            url: `${siteOrigin}/`,
            name: homepageTitle,
            description: homepageDescription,
            isPartOf: { '@id': `${siteOrigin}/#website` },
            mainEntity: { '@id': personId },
        },
        {
            '@type': 'Person',
            '@id': personId,
            name: siteName,
            url: `${siteOrigin}/`,
            jobTitle: 'Full Stack Developer',
            description: portfolioBio,
            image: `${siteOrigin}/pfp1.webp`,
            sameAs: [socialLinks.github, socialLinks.linkedin, socialLinks.twitter, socialLinks.instagram],
        },
    ],
};

const sections = [
    ['hero', 'Home'],
    ['experience', 'Experience'],
    ['work', 'Projects'],
    ['education', 'Education'],
    ['stack', 'Tech stack'],
    ['activity', 'GitHub activity'],
    ['component-library', 'Components'],
    ['visitors', 'Insights'],
    ['contact', 'Contact'],
].map(([id, label]) => ({ id, label }));

export default function Home() {
    return (
        <main className="mx-auto max-w-5xl">
            <JsonLd data={profileData} />
            <SectionRail items={sections} />
            <Header />
            <div className="frame-panel" id="experience"><Experience /></div>
            <div className="frame-panel" id="work"><Projects /></div>
            <div className="frame-panel" id="education"><Education /></div>
            <div className="frame-panel" id="stack" style={{ minHeight: '18rem' }}><TechStack /></div>
            <DeferredHomeSection id="activity" />
            <FeaturedComponents />
            <VisitorsSection />
        </main>
    );
}
