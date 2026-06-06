// ============================================================================
// Áudio mínimo via WebAudio (sem arquivos). Coerência (CLT): só sons que dão
// FEEDBACK relevante (acerto/erro) e o zumbido de alienação. Nada decorativo.
// ============================================================================
let ctx = null;
function ac() {
    if (!ctx)
        ctx = new AudioContext();
    return ctx;
}
function beep(freq, durMs, type = "square", gain = 0.06) {
    try {
        const a = ac();
        const osc = a.createOscillator();
        const g = a.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.value = gain;
        osc.connect(g).connect(a.destination);
        osc.start();
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + durMs / 1000);
        osc.stop(a.currentTime + durMs / 1000);
    }
    catch {
        /* áudio é opcional; ignore falhas (ex.: sem gesto do usuário ainda) */
    }
}
export const sfx = {
    correct: () => {
        beep(660, 90);
        setTimeout(() => beep(880, 120), 90);
    },
    wrong: () => {
        beep(180, 200, "sawtooth", 0.05);
    },
    blip: () => beep(440, 40, "square", 0.04),
    interact: () => beep(520, 60)
};
/**
 * Zumbido de alienação: um drone grave e dissonante cujo volume cresce com a
 * alienação. Reforça (sem palavras) a sensação de "ruído mental".
 */
let drone = null;
export function setAlienationHum(ratio) {
    try {
        const a = ac();
        if (!drone) {
            const osc = a.createOscillator();
            const gain = a.createGain();
            osc.type = "sine";
            osc.frequency.value = 70;
            gain.gain.value = 0;
            osc.connect(gain).connect(a.destination);
            osc.start();
            drone = { osc, gain };
        }
        drone.gain.gain.linearRampToValueAtTime(ratio * 0.05, a.currentTime + 0.5);
        drone.osc.frequency.linearRampToValueAtTime(70 + ratio * 12, a.currentTime + 0.5);
    }
    catch {
        /* ignore */
    }
}
