import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, FileCode2 } from 'lucide-react';
import PixelCurtainPreview from '@/features/components/PixelCurtainPreview';
import InstallCommand from '@/features/components/InstallCommand';
import { componentCatalog, componentPath } from '@/features/components/catalog';
import styles from '@/features/components/component-detail.module.css';
import { pageMetadata, siteName, siteOrigin } from '@/lib/site-metadata';

const previews = { 'pixel-curtain': PixelCurtainPreview };

export const dynamicParams = false;

export function generateStaticParams() {
    return componentCatalog.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const entry = componentCatalog.find((item) => item.slug === slug);
    if (!entry) notFound();

    return pageMetadata({
        path: componentPath(slug),
        title: entry.title,
        socialTitle: `${entry.title} | ${siteName}`,
        description: entry.description,
        image: '/social/portfolio.png',
        imageAlt: `${siteName} portfolio`,
    });
}

export default async function ComponentPage({ params }) {
    const { slug } = await params;
    const entry = componentCatalog.find((item) => item.slug === slug);
    if (!entry) notFound();

    const Preview = previews[slug];
    const sources = entry.sourceFiles.map((name) => ({
        name,
        code: readFileSync(join(process.cwd(), 'src/components/ui', entry.sourceDirectory, name), 'utf8'),
    }));
    const sections = [
        { id: 'playground', label: 'Preview & code' },
        { id: 'installation', label: 'Installation' },
        { id: 'usage', label: 'Usage' },
        ...(entry.props?.length ? [{ id: 'props', label: 'Props' }] : []),
    ];

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                    <Link href="/components">Components</Link>
                    <ChevronRight size={14} aria-hidden="true" />
                    <span aria-current="page">{entry.title}</span>
                </nav>
                <h1>{entry.title}</h1>
                <p>{entry.description}</p>
            </header>
            <div className={styles.layout}>
                <div className={styles.body}>
                    <Preview sources={sources} />

                    <section id="installation" className={styles.docs} aria-labelledby="installation-title">
                        <h2 id="installation-title">Installation</h2>
                        {entry.registryItem && (
                            <>
                                <p>Run this in a project configured for shadcn/ui.</p>
                                <InstallCommand command={`npx shadcn@latest add ${siteOrigin}/r/${entry.registryItem}.json`} />
                                <h3 className={styles.manualHeading}>Manual installation</h3>
                            </>
                        )}
                        <p>Open the Code tab, then copy these files into the same folder in your React project.</p>
                        <ul className={styles.installFiles}>
                            {entry.sourceFiles.map((name) => (
                                <li key={name}><FileCode2 size={16} aria-hidden="true" /> <code>{name}</code></li>
                            ))}
                        </ul>
                    </section>

                    <section id="usage" className={styles.docs} aria-labelledby="usage-title">
                        <h2 id="usage-title">Usage</h2>
                        {entry.notes.map((note) => <p key={note}>{note}</p>)}
                        <pre className={styles.example} tabIndex={0}><code>{entry.usage}</code></pre>
                    </section>

                    {entry.props?.length > 0 && (
                        <section id="props" className={styles.docs} aria-labelledby="props-title">
                            <h2 id="props-title">Props</h2>
                            <dl className={styles.props}>
                                {entry.props.map(({ name, type, defaultValue, description }) => (
                                    <div key={name}>
                                        <dt><code>{name}</code><span>{type} · default <code>{defaultValue}</code></span></dt>
                                        <dd>{description}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    )}
                </div>

                <nav className={styles.contents} aria-label="On this page">
                    <p>On this page</p>
                    <ul>{sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
                </nav>
            </div>
        </main>
    );
}
