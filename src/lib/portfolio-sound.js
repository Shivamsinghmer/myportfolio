const soundKey = 'portfolio-sound';
const soundChangeEvent = 'portfolio-sound-change';
const notes = { mascot: [480, 720, 960], theme: [620, 415], orbit: [330, 495, 660] };
let context;

export function soundEnabled() {
    if (typeof window === 'undefined') return true;
    try {
        return window.localStorage.getItem(soundKey) !== 'off';
    } catch {
        return true;
    }
}

export function setSoundEnabled(enabled) {
    try {
        window.localStorage.setItem(soundKey, enabled ? 'on' : 'off');
    } catch {
        // Storage can be disabled by the browser.
    }
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(soundChangeEvent));
    }
}

export function subscribeSoundEnabled(listener) {
    if (typeof window === 'undefined') return () => {};
    const sync = () => listener(soundEnabled());
    window.addEventListener(soundChangeEvent, sync);
    return () => window.removeEventListener(soundChangeEvent, sync);
}

export async function playPortfolioSound(name) {
    if (!soundEnabled()) return;

    try {
        if (name === 'theme') {
            const click = new Audio('/akoder/switch.mp3');
            click.volume = 0.4;
            await click.play();
            return;
        }
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        context ??= new AudioContext();
        if (context.state === 'suspended') await context.resume();
        if (!soundEnabled()) return;

        notes[name].forEach((frequency, index) => {
            const start = context.currentTime + index * 0.038;
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(frequency, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.042, start + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
            oscillator.connect(gain).connect(context.destination);
            oscillator.start(start);
            oscillator.stop(start + 0.14);
        });
    } catch {
        // Visual interactions still work when the browser blocks audio.
    }
}
