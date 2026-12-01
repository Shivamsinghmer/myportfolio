import { siteOrigin } from '../lib/site-metadata';
import { componentCatalog, componentPath } from '@/features/components/catalog';

export default function sitemap() {
    return [
        { url: `${siteOrigin}/` },
        { url: `${siteOrigin}/projects` },
        { url: `${siteOrigin}/components` },
        ...componentCatalog.map(({ slug }) => ({ url: `${siteOrigin}${componentPath(slug)}` })),
    ];
}
