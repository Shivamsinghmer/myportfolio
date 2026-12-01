export function scrollToSection(element = null) {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    if (element) {
        element.scrollIntoView({ behavior, block: 'start' });
    } else {
        window.scrollTo({ top: 0, behavior });
    }
}
