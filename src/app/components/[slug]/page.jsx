import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Download, FileCode2 } from 'lucide-react';
import PixelCurtainPreview from '@/features/components/PixelCurtainPreview';
import ProfileSwitcherPreview from '@/features/components/ProfileSwitcherPreview';
import LibraryShowcase from '@/features/components/LibraryShowcase';
import { componentDownloads } from '@/features/components/downloads';
import registry from '../../../../registry.json';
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
        image: `/social/components/${entry.slug}.png`,
        imageAlt: `${entry.title} component preview by ${siteName}`,
    });
}

export default async function ComponentPage({ params }) {
    const { slug } = await params;
    const entry = componentCatalog.find((item) => item.slug === slug);
    if (!entry) notFound();

    const Preview = previews[slug] ?? LibraryShowcase;
    const downloads = componentDownloads[slug] ?? [];
    const files = registry.items.find(({ name }) => name === entry.registryItem)?.files
        ?? entry.sourceFiles.map((name) => ({ path: `src/components/ui/${entry.sourceDirectory}/${name}` }));
    const sources = files.filter(({ path }) => !path.endsWith('/LICENSE')).map(({ path }) => ({
        name: path.split('/').at(-1),
        code: readFileSync(join(process.cwd(), 'src', path.slice('src/'.length)), 'utf8'),
    }));
    const sections = [
        { id: 'playground', label: 'Preview & code' },
        { id: 'installation', label: 'Installation' },
        ...(downloads.length ? [{ id: 'downloads', label: 'Downloads' }] : []),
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
                    <Preview slug={slug} sources={sources} />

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
                            {sources.map(({ name }) => (
                                <li key={name}><FileCode2 size={16} aria-hidden="true" /> <code>{name}</code></li>
                            ))}
                        </ul>
                    </section>

                    {downloads.length > 0 && (
                        <section id="downloads" className="component-detail-docs" aria-labelledby="downloads-title">
                            <h2 id="downloads-title">Downloads</h2>
                            <ul className="mt-3 grid gap-2">
                                {downloads.map(({ name, label }) => (
                                    <li key={name}>
                                        <a download={name} href={`${componentPath(slug)}/downloads/${name}`} className="flex min-w-0 items-center gap-3 rounded-lg border border-(--frame-line) px-3 py-2.5 text-sm text-foreground hover:bg-muted/60">
                                            <span className="grid min-w-0 flex-1 gap-0.5">
                                                <span>{label}</span>
                                                <code className="break-all text-xs text-muted-foreground">{name}</code>
                                            </span>
                                            <Download size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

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
