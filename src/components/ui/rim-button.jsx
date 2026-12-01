import Link from 'next/link';

const styles = `
.dh-rim-button {
    --dh-rim-button-colour: var(--dh-accent, #2f66e0);
    --dh-rim: linear-gradient(160deg in oklab, #fff 0%, #b7b9c1 26%, #f7f7f9 48%, #9a9ca5 72%, #e3e4e8 100%);
    display: inline-flex; align-items: center; justify-content: center;
    gap: 0.5em;
    min-height: 2.9em;
    padding: 0 1.15em;
    border: 1.5px solid transparent;
    border-radius: 0.8em;
    background: #2f66e0;
    background:
        linear-gradient(in oklab, color-mix(in oklab, var(--dh-rim-button-colour), #fff 18%), color-mix(in oklab, var(--dh-rim-button-colour), #000 24%)) padding-box,
        var(--dh-rim) border-box;
    box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 0.35),
        inset 0 -1px 0 rgb(0 0 0 / 0.18),
        0 1px 2px rgb(0 0 0 / 0.12),
        0 0.7em 1.5em -0.7em color-mix(in srgb, var(--dh-rim-button-colour) 70%, #000);
    color: var(--dh-on-accent, #fff);
    font-family: inherit;
    font-size: 0.875em;
    font-weight: 550;
    line-height: 1;
    letter-spacing: -0.01em;
    white-space: nowrap; cursor: pointer;
    transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1), filter 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.dh-rim-button svg {
    flex: none;
    width: 1em;
    height: 1em;
}

.dh-rim-button__arrow {
    transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1);
}

.dh-rim-button--white {
    background: #f6f6f7;
    background: linear-gradient(#fff, #f6f6f7) padding-box, var(--dh-rim) border-box;
    box-shadow:
        inset 0 1px 0 #fff,
        inset 0 -1px 0 rgb(0 0 0 / 0.04),
        0 1px 2px rgb(0 0 0 / 0.12),
        0 0.7em 1.5em -0.7em rgb(4 12 48 / 0.5);
    color: #151515;
    font-weight: 500;
}

.dh-rim-button--icon {
    min-width: 2.9em;
    padding-inline: 0.55em;
}

.dh-rim-button:active:not(:disabled) {
    transform: scale(0.97);
}

.dh-rim-button:focus-visible {
    outline: 2px solid var(--dh-faint, #8a8a8a);
    outline-offset: 3px;
}

.dh-rim-button:disabled {
    opacity: 0.55;
    cursor: default;
}

@media (hover: hover) {
    .dh-rim-button:hover:not(:disabled) { filter: brightness(1.07); }
    .dh-rim-button--white:hover:not(:disabled) { filter: brightness(0.98); }
    .dh-rim-button:hover:not(:disabled) .dh-rim-button__arrow { transform: translateX(2px); }
}

@media (prefers-reduced-motion: reduce) {
    .dh-rim-button,
    .dh-rim-button__arrow { transition: none; }
    .dh-rim-button:active:not(:disabled),
    .dh-rim-button:hover:not(:disabled) .dh-rim-button__arrow { transform: none; }
}
`;

const arrow = (
    <svg className="dh-rim-button__arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12H20M14 18L20 12L14 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export function RimButton({ as: Element = 'button', white = false, withArrow = false, className, children, ...props }) {
    const classes = ['dh-rim-button', white && 'dh-rim-button--white', className].filter(Boolean).join(' ');

    return (
        <>
            <style href="portfolio-rim-button" precedence="default">{styles}</style>
            <Element {...(Element === 'button' ? { type: 'button' } : {})} {...props} className={classes}>
                {children}
                {withArrow && arrow}
            </Element>
        </>
    );
}

export function RimLink(props) {
    return <RimButton as={Link} {...props} />;
}
