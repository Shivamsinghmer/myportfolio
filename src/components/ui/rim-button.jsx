import Link from 'next/link';
import './rim-button.css';

const arrow = (
    <svg className="dh-rim-button__arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12H20M14 18L20 12L14 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export function RimButton({ as: Element = 'button', white = false, withArrow = false, className, children, ...props }) {
    const classes = ['dh-rim-button', white && 'dh-rim-button--white', className].filter(Boolean).join(' ');

    return (
        <Element {...(Element === 'button' ? { type: 'button' } : {})} {...props} className={classes}>
            {children}
            {withArrow && arrow}
        </Element>
    );
}

export function RimLink(props) {
    return <RimButton as={Link} {...props} />;
}
