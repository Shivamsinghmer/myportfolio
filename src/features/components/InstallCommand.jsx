'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import styles from './component-detail.module.css';

export default function InstallCommand({ command }) {
    const [status, setStatus] = useState('');
    const copied = status === 'Command copied';

    async function copyCommand() {
        try {
            await navigator.clipboard.writeText(command);
            setStatus('Command copied');
        } catch {
            setStatus('Select the command to copy it manually.');
        }
    }

    return (
        <>
            <div className={styles.command}>
                <pre tabIndex={0}><code>{command}</code></pre>
                <button type="button" onClick={copyCommand} aria-label="Copy install command">
                    {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                </button>
            </div>
            <div className={copied || !status ? 'sr-only' : styles.commandStatus} role="status">{status}</div>
        </>
    );
}
