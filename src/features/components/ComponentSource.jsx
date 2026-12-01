'use client';

import { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import styles from './components.module.css';

export default function ComponentSource({ sources }) {
    const [file, setFile] = useState(0);
    const [feedback, setFeedback] = useState('');
    const request = useRef(0);
    const source = sources[file];
    const copied = feedback === 'Copied';

    async function copyCode() {
        const current = ++request.current;
        try {
            await navigator.clipboard.writeText(source.code);
            if (current === request.current) setFeedback('Copied');
        } catch {
            if (current === request.current) setFeedback('Select the code below to copy it manually.');
        }
    }

    return (
        <div className={styles.source}>
            <div className={styles.sourceBar}>
                <div role="group" aria-label="Source files" className={styles.files}>
                    {sources.map(({ name }, index) => (
                        <button type="button" key={name} aria-pressed={index === file} onClick={() => {
                            request.current++;
                            setFile(index);
                            setFeedback('');
                        }}>
                            {name}
                        </button>
                    ))}
                </div>
                <button type="button" className={styles.copy} onClick={copyCode} aria-label={`Copy ${source.name}`}>
                    {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                    {copied ? 'Copied' : 'Copy code'}
                </button>
            </div>
            <div className={copied ? 'sr-only' : styles.feedback} role="status">{feedback}</div>
            <pre key={source.name} tabIndex={0} aria-label={source.name}><code>{source.code}</code></pre>
        </div>
    );
}
