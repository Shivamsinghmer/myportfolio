export default function sitemap() {
    const baseUrl = 'https://shivammer.me'; // Replace with actual domain

    // Get current date for lastModified
    const lastModified = new Date();

    return [
        {
            url: baseUrl,
            lastModified,
            changeFrequency: 'monthly',
            priority: 1,
        },
        {
            url: `${baseUrl}/projects`,
            lastModified,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
    ];
}
