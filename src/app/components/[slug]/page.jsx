import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, FileCode2 } from 'lucide-react';
import PixelCurtainPreview from '@/features/components/PixelCurtainPreview';
import ProfileSwitcherPreview from '@/features/components/ProfileSwitcherPreview';
import { CodeBlock } from '@/components/ui/code-block';
import { componentCatalog, componentPath } from '@/features/components/catalog';
import { pageMetadata, siteName, siteOrigin } from '@/lib/site-metadata';

const previews = {
    'pixel-curtain': PixelCurtainPreview,
    'profile-switcher': ProfileSwitcherPreview,
};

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
        <main className="component-detail-page">
            <header className="component-detail-header">
                <nav className="component-detail-breadcrumb" aria-label="Breadcrumb">
                    <Link href="/components">Components</Link>
                    <ChevronRight size={14} aria-hidden="true" />
                    <span aria-current="page">{entry.title}</span>
                </nav>
                <h1>{entry.title}</h1>
                <p>{entry.description}</p>
            </header>
            <div className="component-detail-layout">
                <div className="component-detail-body">
                    <Preview sources={sources} />

                    <section id="installation" className="component-detail-docs" aria-labelledby="installation-title">
                        <h2 id="installation-title">Installation</h2>
                        {entry.registryItem && (
                            <>
                                <p>Run this in a project configured for shadcn/ui.</p>
                                <CodeBlock
                                    language="bash"
                                    filename="Terminal"
                                    code={`npx shadcn@latest add ${siteOrigin}/r/${entry.registryItem}.json`}
                                    copyLabel="Copy install command"
                                    showLineNumbers={false}
                                    className="mt-3.5 rounded-[9px] border border-[#30313b]"
                                />
                                <h3 className="component-detail-manual-heading">Manual installation</h3>
                            </>
                        )}
                        <p>Open the Code tab and copy the source into your React 19 project with Tailwind CSS v4.</p>
                        <ul className="component-detail-install-files">
                            {entry.sourceFiles.map((name) => (
                                <li key={name}><FileCode2 size={16} aria-hidden="true" /> <code>{name}</code></li>
                            ))}
                        </ul>
                    </section>

                    <section id="usage" className="component-detail-docs" aria-labelledby="usage-title">
                        <h2 id="usage-title">Usage</h2>
                        {entry.notes.map((note) => <p key={note}>{note}</p>)}
                        <CodeBlock
                            language="jsx"
                            filename="Usage example"
                            code={entry.usage}
                            className="mt-3.5 rounded-[9px] border border-[#30313b]"
                        />
                    </section>

                    {entry.props?.length > 0 && (
                        <section id="props" className="component-detail-docs" aria-labelledby="props-title">
                            <h2 id="props-title">Props</h2>
                            <dl className="component-detail-props">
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

            </div>
            <nav className="component-detail-contents" aria-label="On this page">
                <div className="component-detail-contents-inner">
                    <p>On this page</p>
                    <ul>{sections.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
                </div>
            </nav>
        </main>
    );
}
