import { RimLink } from '@/components/ui/rim-button';
import { AboutMascots } from '@/vendor/akoder/components/landing/about-mascots';
import { componentCatalog } from './catalog';
import ComponentCards from './ComponentCards';
import styles from './components.module.css';

export default function FeaturedComponents() {
    const featured = componentCatalog.filter((entry) => entry.featured).slice(0, 4);
    if (featured.length === 0) return null;

    return (
        <section className="frame-panel" id="component-library" aria-labelledby="featured-components">
            <div className={styles.featured}>
                <header className={styles.featuredHeader}>
                    <div>
                        <h2 id="featured-components" className="frame-heading">Components</h2>
                        <p>Reusable interactions from this portfolio, with live demos and source code.</p>
                    </div>
                    <AboutMascots side="left" />
                </header>
                <ComponentCards entries={featured} heading="h3" />
                <div className={styles.featuredAction}>
                    <RimLink href="/components" withArrow>Browse components</RimLink>
                </div>
            </div>
        </section>
    );
}
