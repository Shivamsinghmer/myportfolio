'use client';

import { useId, useRef, useState } from 'react';
import { Code2, Play, RotateCcw } from 'lucide-react';
import { CodeBlock } from '@/components/ui/code-block';

const tabs = [
    { name: 'Preview', icon: Play },
    { name: 'Code', icon: Code2 },
];

export default function ComponentPlayground({ children, onReplay, sources }) {
    const [active, setActive] = useState(0);
    const [openedCode, setOpenedCode] = useState(false);
    const id = useId();
    const tabRefs = useRef([]);

    function selectTab(index) {
        setActive(index);
        if (index === 1) setOpenedCode(true);
    }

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
        selectTab(next);
        tabRefs.current[next]?.focus();
    }

    return (
        <section className="component-detail-playground" id="playground" aria-label="Component playground">
            <div className="component-detail-toolbar">
                <div role="tablist" aria-label="Component playground" onKeyDown={onTabKey} className="component-detail-tabs">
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
                            onClick={() => selectTab(index)}
                        >
                            <Icon size={14} aria-hidden="true" /> {name}
                        </button>
                    ))}
                </div>
                {active === 0 && onReplay && (
                    <button type="button" className="component-detail-replay" onClick={onReplay}>
                        <RotateCcw size={15} aria-hidden="true" /> Replay
                    </button>
                )}
            </div>
            <div role="tabpanel" id={`${id}-panel-0`} aria-labelledby={`${id}-tab-0`} hidden={active !== 0} className="component-detail-preview-panel">
                {children}
            </div>
            <div role="tabpanel" id={`${id}-panel-1`} aria-labelledby={`${id}-tab-1`} hidden={active !== 1} className="component-detail-code-panel">
                {openedCode && <CodeBlock language="jsx" tabs={sources} />}
            </div>
        </section>
    );
}
