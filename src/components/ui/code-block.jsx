'use client';

import { useEffect, useRef, useState } from 'react';
import CopyButton from './CopyButton';

const codeClass = 'max-h-[295px] overflow-auto px-4 py-3 text-xs/[1.65] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8caff] sm:max-h-[340px]';

// Adapted from https://ui.aceternity.com/components/code-block.
export function CodeBlock({
    language,
    filename,
    code,
    tabs,
    highlightLines = [],
    copyLabel,
    showLineNumbers = true,
    className,
}) {
    const [activeTab, setActiveTab] = useState(0);
    const [feedback, setFeedback] = useState('');
    const request = useRef(0);
    const reset = useRef(undefined);
    const codeRegion = useRef(null);
    const [Highlighter, setHighlighter] = useState(null);
    const hasTabs = Boolean(tabs?.length);
    const active = hasTabs ? tabs[activeTab] : { name: filename, code };
    const copied = feedback === 'Copied';

    useEffect(() => () => clearTimeout(reset.current), []);
    useEffect(() => {
        let disposed = false;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            import('./code-highlight').then(({ default: highlight }) => {
                if (!disposed) setHighlighter(() => highlight);
            }).catch(() => {
                // The plain code and clipboard are usable if the chunk cannot load.
            });
        }, { rootMargin: '160px 0px' });
        observer.observe(codeRegion.current);
        return () => {
            disposed = true;
            observer.disconnect();
        };
    }, []);

    function selectFile(index) {
        if (index === activeTab) return;
        request.current++;
        clearTimeout(reset.current);
        setFeedback('');
        setActiveTab(index);
    }

    async function copyCode() {
        const current = ++request.current;
        clearTimeout(reset.current);
        try {
            await navigator.clipboard.writeText(active.code);
            if (current !== request.current) return;
            setFeedback('Copied');
            reset.current = setTimeout(() => setFeedback(''), 2000);
        } catch {
            if (current === request.current) setFeedback('Select the text below to copy it manually.');
        }
    }

    return (
        <div className={`min-w-0 overflow-hidden bg-[#121318] font-mono text-[#e6e6ee] ${className || ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d303a] bg-[#1a1b22] px-2.5 py-1.5">
                {hasTabs ? (
                    <div role="group" aria-label="Source files" className="flex min-w-0 flex-wrap gap-1">
                        {tabs.map(({ name }, index) => (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={index === activeTab}
                                onClick={() => selectFile(index)}
                                className="min-h-9 cursor-pointer rounded-[5px] px-2 text-xs text-[#b2b3c3] hover:bg-[#30313b] hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8caff] aria-pressed:bg-[#30313b] aria-pressed:text-white"
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                ) : (
                    <span className="px-1 text-xs text-[#b2b3c3]">{filename}</span>
                )}
                <CopyButton copied={copied} onClick={copyCode} label={copyLabel || `Copy ${active.name}`} />
            </div>
            <div className={copied || !feedback ? 'sr-only' : 'px-4 pt-2 text-xs text-amber-200'} role="status">{feedback}</div>
            <div ref={codeRegion}>
                {Highlighter ? <Highlighter
                    key={active.name}
                    language={active.language || language}
                    useInlineStyles={false}
                    showLineNumbers={showLineNumbers}
                    wrapLines
                    lineProps={(line) => ({
                        className: (active.highlightLines || highlightLines).includes(line) ? 'block bg-white/8' : 'block',
                    })}
                    tabIndex={0}
                    aria-label={active.name}
                    className={`${codeClass} [&_.react-syntax-highlighter-line-number]:select-none [&_.react-syntax-highlighter-line-number]:text-slate-500 [&_.token.boolean]:text-amber-300 [&_.token.comment]:text-slate-400 [&_.token.function]:text-sky-300 [&_.token.keyword]:text-violet-300 [&_.token.number]:text-amber-300 [&_.token.punctuation]:text-slate-400 [&_.token.string]:text-emerald-300 [&_.token.tag]:text-rose-300`}
                >
                    {active.code}
                </Highlighter> : (
                    <pre tabIndex={0} aria-label={active.name} className={codeClass}><code>{active.code}</code></pre>
                )}
            </div>
        </div>
    );
}
