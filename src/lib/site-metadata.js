export const siteOrigin = 'https://www.shivammer.me';
export const portfolioBio = 'I like turning rough ideas into useful products and making the little details feel right.';
export const siteName = 'Shivam Singh Mer';
export const homepageTitle = `${siteName} — Full Stack Developer`;
export const homepageDescription = 'I’m Shivam Singh Mer, a full stack developer based in Kanpur, India. Explore the web apps I’ve built, my engineering experience, and how to get in touch.';
export const projectsDescription = 'Explore web apps and experiments by Shivam Singh Mer, including Knorvex, Verido, BRX Labz, and StockSense, with links to live demos and source code.';
export const personId = `${siteOrigin}/#shivam-singh-mer`;

export function projectFragment(id) {
    return `project-${id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export function pageMetadata({ path, title, socialTitle = title, description, image, imageAlt }) {
    const url = new URL(path, siteOrigin).href;
    const shareImage = { url: image, width: 1200, height: 630, alt: imageAlt };

    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            type: 'website',
            locale: 'en_IN',
            siteName,
            url,
            title: socialTitle,
            description,
            images: [shareImage],
        },
        twitter: {
            card: 'summary_large_image',
            creator: '@ShivamSinghMer',
            title: socialTitle,
            description,
            images: [shareImage],
        },
    };
}
