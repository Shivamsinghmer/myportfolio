import Image from 'next/image';
import { AboutMascots } from '@/vendor/akoder/components/landing/about-mascots';
import ComponentCards from '@/features/components/ComponentCards';
import { componentCatalog } from '@/features/components/catalog';
import { pageMetadata, siteName } from '@/lib/site-metadata';

export const metadata = pageMetadata({
    path: '/components',
    title: 'Components',
    socialTitle: `Components | ${siteName}`,
    description: 'Browse reusable React components by Shivam Singh Mer, with live previews and copyable source code.',
    image: '/social/components.png',
    imageAlt: 'Components by Shivam Singh Mer, reusable React components with live demos',
});

export default function ComponentsPage() {
    return (
        <main className="component-library-page">
            <header className="component-library-header">
                <div className="component-library-featured-header">
                    <div>
                        <div className="component-library-title">
                            <Image src="/illustrations/components.svg" alt="" width={46} height={46} unoptimized />
                            <h1>Components</h1>
                        </div>
                        <p>Explore the interactions I built for this portfolio. Each component includes a live preview and source code.</p>
                    </div>
                    <AboutMascots side="right" />
                </div>
            </header>
            <ComponentCards entries={componentCatalog} showUpcoming interactive />
        </main>
    );
}
