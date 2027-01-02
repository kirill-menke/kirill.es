/*
 * What makes a strip (sketch/strip.js, in its px) a film, drawn by FilmSketch.svelte: a frame's
 * stretch of it runs from the middle of the frame line before it to the middle of the one after,
 * with as many whole sprocket holes along each edge as fit it, so that every frame sits the same
 * way between them, and the frame lines are hatched. Each part comes with its share of the
 * drawing-on (`a` to `b`, 0 to 1), as the strip's own lines do.
 */
import { random, rough } from '#lib/components/sketch/sketch.js';
import { f, pt, drawStrip } from '#lib/components/sketch/strip.js';

/* The strip of a wide page, for the first render, before Reel has measured its own */
export const WIDE = {
	width: 3920,
	height: 504,
	frame: 736,
	pitch: 786,
	lead: 20,
	over: 36,
	under: 36
};

// A sprocket hole every 1.5rem or so, its rows' middles 14px in from the edges (the film's)
const HOLE_PITCH = 24;
const ROW = 14;
// The holes are a few drawn once each, used again and again in no order you could follow
const SHAPES = 7;
// The hatching on the frame lines keeps this far in from the edges, clear of the holes
const CLEAR = 25;

/* A sprocket hole as a wobbly loop of the pencil round 0, 0, closed a little past where it
   started */
const hole = (seed) =>
	rough({ x: -5.5, y: -4, w: 11, h: 8, r: 2.6 }, seed, {
		wobble: 0.7,
		from: 3 + 9 * Math.abs(random(seed)()),
		over: 5,
		step: 3,
		digits: 1
	});

/* The rows of holes: `shapes` (a few holes, each drawn by `hole`) and, for each row, where its
   holes go and which shape each is ([x, y, shape]). Along a row each frame's holes are spaced
   evenly over its stretch; those the cut at either end would go through are left out. */
function holes({ width, height, count, frame, pitch, lead }, seed) {
	const n = Math.max(1, Math.round(pitch / HOLE_PITCH));
	const step = pitch / n;
	const start = lead - (pitch - frame) / 2;
	const xs = Array.from({ length: count * n }, (_, k) => start + (k + 0.5) * step).filter(
		(x) => x > 22 && x < width - 22
	);
	const rand = random(seed);
	return {
		shapes: Array.from({ length: SHAPES }, (_, j) => hole(seed + j)),
		rows: [ROW, height - ROW].map((y) =>
			xs.map((x) => [+f(x), y, Math.floor(Math.abs(rand()) * SHAPES)])
		)
	};
}

/* Pencil hatching over every frame line between the rows of holes, the half ones at the cut
   ends too: strokes rising to the right, a little uneven in spacing and slope */
function hatching({ width, height, count, frame, pitch, lead }, seed) {
	const rand = random(seed);
	const gap = pitch - frame;
	const strokes = [];
	for (let k = 0; k <= count; k++) {
		const x0 = Math.max(2, lead + k * pitch - gap + 2.5);
		const x1 = Math.min(width - 2, lead + k * pitch - 2.5);
		if (x1 - x0 < 2) continue;
		const rise = (x1 - x0) * 0.85;
		for (let y = CLEAR + rise; y < height - CLEAR; y += 4.2 + rand() * 0.7) {
			const a = [x0 + rand() * 0.6, y + rand() * 0.8];
			const b = [x1 + rand() * 0.6, y - rise + rand() * 1.2];
			strokes.push(`M${pt(a)}L${pt(b)}`);
		}
	}
	return strokes.join('');
}

/* The film of `count` frames laid out as `layout`: the strip's own drawing with its holes
   pencilled in, each row wiped on from the left over its share in `wipes`, and the `hatching` of
   its frame lines, wiped on likewise. */
export function drawFilm(count, layout) {
	const size = { ...layout, count };
	return {
		...drawStrip(count, layout),
		holes: holes(size, 301),
		wipes: [
			[0.05, 0.5],
			[0.15, 0.6]
		],
		hatching: { d: hatching(size, 401), a: 0.6, b: 1 }
	};
}
