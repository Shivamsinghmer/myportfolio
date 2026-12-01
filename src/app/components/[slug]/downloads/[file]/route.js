import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentDownloads } from '@/features/components/downloads';
import { sampleActivity } from '@/features/components/sample-activity';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
    return Object.entries(componentDownloads).flatMap(([slug, downloads]) =>
        downloads.map(({ name }) => ({ slug, file: name })),
    );
}

export async function GET(_request, { params }) {
    const { slug, file } = await params;
    const asset = Object.hasOwn(componentDownloads, slug)
        ? componentDownloads[slug].find(({ name }) => name === file)
        : undefined;
    if (!asset) return new Response(null, { status: 404 });

    let body;
    if (asset.source) {
        const path = asset.source.startsWith('public/')
            ? join(process.cwd(), 'public', asset.source.slice('public/'.length))
            : join(process.cwd(), 'src', asset.source.slice('src/'.length));
        body = await readFile(path);
    } else {
        body = JSON.stringify(sampleActivity, null, 2);
    }

    return new Response(body, {
        headers: {
            'Content-Type': asset.type,
            'Content-Disposition': `attachment; filename="${asset.name}"`,
        },
    });
}
