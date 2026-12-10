import { projects } from '@/data/projects';
import { socialLinks } from '@/data/social-links';
import { portfolioBio, siteName, siteOrigin } from '@/lib/site-metadata';

export const dynamic = 'force-static';

export function GET() {
    const featured = projects.slice(0, 4).map(({ title, live, description }) => (
        `- [${title}](${live}): ${description}`
    ));
    const text = [
        `# ${siteName}`,
        '',
        `> ${portfolioBio}`,
        '',
        `[Portfolio](${siteOrigin}/) — Full Stack Developer, Kanpur, India.`,
        '',
        '## Selected projects',
        ...featured,
        `- [All projects](${siteOrigin}/projects)`,
        `- [Components](${siteOrigin}/components): Reusable interactions from this portfolio, with live demos and source code.`,
        '',
        '## Contact',
        `- [Email](${socialLinks.email})`,
        `- [LinkedIn](${socialLinks.linkedin})`,
        `- [GitHub](${socialLinks.github})`,
        '',
    ].join('\n');

    return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
