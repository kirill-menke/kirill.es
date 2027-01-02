/*
 * The sound round the joint as Seam.svelte draws it: a stroke of the pencil up and down for every
 * few hundredths of a second, as long as the sound is loud there. In px of the drawing.
 */
import { line, path, random } from '#lib/components/sketch/sketch.js';
import { A_SECOND, PEAKS } from './data.js';

// Strokes stand no closer than this
const APART = 3.3;

/** The strokes of the sound from `from` to `to`, in its seconds, drawn from `x` on, `px` of it a
 *  second, round the middle of `height` */
export function strokes({ x, from, to, px, height }, seed) {
	const rand = random(seed);
	const every = Math.ceil((APART * A_SECOND) / px);
	const last = Math.min(PEAKS.length, Math.round(to * A_SECOND));
	const middle = height / 2;
	let d = '';
	for (let i = Math.round(from * A_SECOND); i < last; i += every) {
		const loud = Math.max(...PEAKS.slice(i, Math.min(last, i + every))) / 99;
		const long = 0.8 + loud * (middle - 3);
		const at = x + ((i + every / 2) / A_SECOND - from) * px + rand() * 0.35;
		d += path`M${at + 0.5 + rand() * 0.3} ${middle - long - rand() * 1.2}L${at - 0.5 + rand() * 0.3} ${middle + long + rand() * 1.2}`;
	}
	return d;
}

/** A line that measures from `a` to `b` at the height `y`, with a mark across each end */
export function measure(a, b, y, seed) {
	const end = (x, k) => path`M${x - 0.6} ${y - 4}L${x + 0.4} ${y + 4 + k * 0.5}`;
	return end(a, 0) + end(b, 1) + line([a, y], [b, y], seed, { wobble: 0.5, step: 8 });
}
