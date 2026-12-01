import ProjectsView from '../../features/projects/ProjectsView';
import JsonLd from '../../components/layout/JsonLd';
import { projects } from '@/data/projects';
import { pageMetadata, personId, projectFragment, projectsDescription, siteName, siteOrigin } from '../../lib/site-metadata';

const title = `Projects | ${siteName}`;
const url = `${siteOrigin}/projects`;

export const metadata = pageMetadata({
    path: '/projects',
    title: 'Projects',
    socialTitle: title,
    description: projectsDescription,
    image: '/social/projects.png',
    imageAlt: 'Projects by Shivam Singh Mer, including web apps and side projects',
});

const projectsData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    url,
    name: title,
    description: projectsDescription,
    isPartOf: { '@id': `${siteOrigin}/#website` },
    author: { '@type': 'Person', '@id': personId, name: siteName },
    breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
            { '@type': 'ListItem', position: 2, name: 'Projects', item: url },
        ],
    },
    mainEntity: {
        '@type': 'ItemList',
        itemListElement: projects.map(({ id, title, description }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
                '@type': 'CreativeWork',
                url: `${url}#${projectFragment(id)}`,
                name: title,
                description,
            },
        })),
    },
};

export default function AllProjects() {
    return (
        <>
            <JsonLd data={projectsData} />
            <ProjectsView projects={projects} />
        </>
    );
}
