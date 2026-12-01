'use client';

import { useId, useRef, useState } from 'react';
import { Code2, Play, RotateCcw } from 'lucide-react';
import ComponentSource from './ComponentSource';
import styles from './component-detail.module.css';

const tabs = [
    { name: 'Preview', icon: Play },
    { name: 'Code', icon: Code2 },
];

export default function ComponentPlayground({ children, onReplay, sources }) {
    const [active, setActive] = useState(0);
    const id = useId();
    const tabRefs = useRef([]);

    function onTabKey(event) {
        let next;
        switch (event.key) {
            case 'ArrowRight': next = (active + 1) % tabs.length; break;
            case 'ArrowLeft': next = (active + tabs.length - 1) % tabs.length; break;
            case 'Home': next = 0; break;
            case 'End': next = tabs.length - 1; break;
            default: return;
        }
        event.preventDefault();
        setActive(next);
        tabRefs.current[next]?.focus();
    }

    return (
        <section className={styles.playground} id="playground" aria-label="Component playground">
            <div className={styles.toolbar}>
                <div role="tablist" aria-label="Component playground" onKeyDown={onTabKey} className={styles.tabs}>
                    {tabs.map(({ name, icon: Icon }, index) => (
                        <button
                            type="button"
                            role="tab"
                            key={name}
                            id={`${id}-tab-${index}`}
                            aria-controls={`${id}-panel-${index}`}
                            aria-selected={active === index}
                            tabIndex={active === index ? 0 : -1}
                            ref={(element) => { tabRefs.current[index] = element; }}
                            onClick={() => setActive(index)}
                        >
                            <Icon size={14} aria-hidden="true" /> {name}
                        </button>
                    ))}
                </div>
                {active === 0 && onReplay && (
                    <button type="button" className={styles.replay} onClick={onReplay}>
                        <RotateCcw size={15} aria-hidden="true" /> Replay
                    </button>
                )}
            </div>
            <div role="tabpanel" id={`${id}-panel-0`} aria-labelledby={`${id}-tab-0`} hidden={active !== 0} className={styles.previewPanel}>
                {children}
            </div>
            <div role="tabpanel" id={`${id}-panel-1`} aria-labelledby={`${id}-tab-1`} hidden={active !== 1} className={styles.codePanel}>
                <ComponentSource sources={sources} />
            </div>
        </section>
    );
}
