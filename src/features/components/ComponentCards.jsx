import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Window } from '@/components/ui/stageshow/window';
import { componentPath } from './catalog';
import styles from './components.module.css';

export default function ComponentCards({ entries, heading: Heading = 'h2' }) {
    return (
        <ul className={styles.cards}>
            {entries.map(({ slug, title, category, description, poster }) => (
                <li key={slug}>
                    <Link href={componentPath(slug)} className={styles.card} aria-label={title}>
                        <Window url="shivammer.me" lights="grey" className={styles.window} aria-hidden="true">
                            <div className={styles.cardPreview} data-preview={slug}>
                                <span>{poster}</span>
                            </div>
                        </Window>
                        <div className={styles.cardContent}>
                            <div>
                                <span className={styles.category}>{category}</span>
                                <Heading>{title}</Heading>
                                <p>{description}</p>
                            </div>
                            <ArrowUpRight size={18} aria-hidden="true" />
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
