import { siteOrigin } from '../lib/site-metadata';

export default function sitemap() {
    return [
        { url: `${siteOrigin}/` },
        { url: `${siteOrigin}/projects` },
    ];
}
