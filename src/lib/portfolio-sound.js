const soundKey = 'portfolio-sound';
const soundChangeEvent = 'portfolio-sound-change';
const notes = { mascot: [480, 720, 960], theme: [620, 415], orbit: [330, 495, 660] };
const clips = {
    avatar: { src: '/avatar-glitch.wav', volume: 1 },
    theme: { src: '/akoder/switch.mp3', volume: 0.4 },
    wave: { src: '/akoder/vibration.mp3', volume: 0.6 },
};
const players = new Map();
let context;
let soundOverride;

export function soundEnabled() {
    if (typeof window === 'undefined') return true;
    if (soundOverride !== undefined) return soundOverride;
    try {
        return window.localStorage.getItem(soundKey) !== 'off';
    } catch {
        return true;
    }
}

export function setSoundEnabled(enabled) {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(soundKey, enabled ? 'on' : 'off');
        soundOverride = undefined;
    } catch {
        soundOverride = enabled;
    }
    if (!enabled) {
        for (const audio of players.values()) audio.pause();
    }
    window.dispatchEvent(new Event(soundChangeEvent));
}

export function subscribeSoundEnabled(listener) {
    if (typeof window === 'undefined') return () => {};
    const sync = () => listener(soundEnabled());
    const syncStorage = (event) => {
        if (event.key !== soundKey && event.key !== null) return;
        if (!soundEnabled()) {
            for (const audio of players.values()) audio.pause();
        }
        sync();
    };
    window.addEventListener(soundChangeEvent, sync);
    window.addEventListener('storage', syncStorage);
    return () => {
        window.removeEventListener(soundChangeEvent, sync);
        window.removeEventListener('storage', syncStorage);
    };
}

export function preparePortfolioSound(name) {
    if (typeof window === 'undefined' || !soundEnabled() || !clips[name]) return;
    let audio = players.get(name);
    if (!audio || audio.error) {
        const { src, volume } = clips[name];
        audio = new Audio();
        audio.preload = 'auto';
        audio.volume = volume;
        audio.src = src;
        players.set(name, audio);
    }
    return audio;
}

export function stopPortfolioSound(name) {
    players.get(name)?.pause();
}

export async function playPortfolioSound(name, { loop = false } = {}) {
    if (typeof window === 'undefined' || !soundEnabled()) return;

    try {
        if (clips[name]) {
            const audio = preparePortfolioSound(name);
            if (!audio) return;
            audio.loop = loop;
            if (audio.currentTime) audio.currentTime = 0;
            await audio.play();
            return;
        }
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext || !notes[name]) return;
        if (!context || context.state === 'closed') context = new AudioContext();
        if (context.state !== 'running') await context.resume();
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
