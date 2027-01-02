/*
 * A music box: each tooth of its comb rings as the card's hole passes it, a bell-like tone with a
 * short tick of the metal at its start. Made in the browser. wake() has to be called inside a press
 * or a key, as a browser lets sound begin only there; until then, and where there is no Web Audio,
 * it is silent. A while after the last tone it goes back to sleep, and with rest() at once.
 */
let context;
let out;
let later = 0;

// As long as the last tone rings, and then some, in ms
const AWAKE = 4000;

export function wake() {
	if (!globalThis.AudioContext) return;
	if (!context) {
		context = new AudioContext();
		// A quick pull strikes many teeth at once: held together, so that they never clip
		out = new DynamicsCompressorNode(context, { threshold: -18, ratio: 6, release: 0.2 });
		out.connect(new GainNode(context, { gain: 0.3 })).connect(context.destination);
	}
	// Refused where there is nothing to sound on
	if (context.state !== 'running') context.resume().catch(() => {});
	stay();
}

export function rest() {
	clearTimeout(later);
	context?.suspend();
}

function stay() {
	clearTimeout(later);
	later = setTimeout(rest, AWAKE);
}

// The partials of a tooth: how high over its note, how loud, and for how many seconds
const PARTIALS = [
	[1, 0.3, 1.5],
	[2, 0.06, 0.6],
	[6.27, 0.035, 0.09]
];
// The note that ROWS counts from, an octave over the piano's middle C
const BASE = 523.25;

/** Rings `note` (semitones over the C), `after` seconds from now */
export function chime(note, after = 0) {
	if (context?.state !== 'running') return;
	stay();
	const at = context.currentTime + after;
	for (const [over, loud, long] of PARTIALS) {
		const tone = new OscillatorNode(context, { frequency: BASE * 2 ** (note / 12) * over });
		const gain = new GainNode(context, { gain: 0 });
		gain.gain.setValueAtTime(0, at);
		gain.gain.linearRampToValueAtTime(loud, at + 0.004);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
		tone.connect(gain).connect(out);
		tone.start(at);
		tone.stop(at + long);
	}
}
