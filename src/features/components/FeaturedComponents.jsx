import { RimLink } from '@/components/ui/rim-button';
import { AboutMascots } from '@/vendor/akoder/components/landing/about-mascots';
import { componentCatalog } from './catalog';
import ComponentCards from './ComponentCards';

export default function FeaturedComponents() {
    const featured = componentCatalog.filter((entry) => entry.featured).slice(0, 4);
    if (featured.length === 0) return null;

    return (
        <section className="frame-panel" id="component-library" aria-labelledby="featured-components">
            <div className="component-library-featured">
                <header className="component-library-featured-header">
                    <div>
                        <h2 id="featured-components" className="frame-heading">Components</h2>
                        <p>Reusable interactions from this portfolio, with live demos and source code.</p>
                    </div>
                    <AboutMascots side="left" />
                </header>
                <ComponentCards entries={featured} heading="h3" showUpcoming />
                <div className="component-library-featured-action">
                    <RimLink href="/components" withArrow>Browse components</RimLink>
                </div>
            </div>
        </section>
    );
}
