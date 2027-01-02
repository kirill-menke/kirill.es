/*
 * What makes a strip (sketch/strip.js, in its px) a music box's card, drawn by CardSketch.svelte:
 * over the pictures a ruled line for each of its notes, the letters of them at the card's start,
 * bar lines down the whole of it between the pictures and finer ones for the beats, and the tune
 * (tune.js) punched into the lines. Each part comes with its share of the drawing-on (`a` to `b`,
 * 0 to 1), as the strip's own lines do.
 */
import { path, random, rough } from '#lib/components/sketch/sketch.js';
import { along, drawStrip, f, spread } from '#lib/components/sketch/strip.js';
import { BARS, NAMES, ROWS } from './tune.js';

/* The card of a wide page, for the first render, before Reel has measured its own */
export const WIDE = {
	width: 3920,
	height: 580,
	frame: 736,
	pitch: 786,
	lead: 20,
	over: 112,
	under: 36
};

/** Where the tooth stands that the holes pass, in px from the reel's edge */
export const TOOTH = 44;
// The ruled lines: the first one's place and how far apart they are
const TOP = 13;
const GAP = 6.9;
const SHAPES = 6;

const row = (note) => TOP + ROWS.indexOf(note) * GAP;

/* A hole as a wobbly round of the pencil about 0, 0, closed a little past where it started */
const hole = (seed) =>
	rough({ x: -4.9, y: -4.7, w: 9.8, h: 9.4, r: 4.65 }, seed, {
		wobble: 0.55,
		from: 12 * Math.abs(random(seed)()),
		over: 4,
		step: 3.2,
		digits: 1
	});

/* The tune's holes, in the order the tooth meets them: { x, y, note, shape } */
function holes({ pitch }, seed) {
	const rand = random(seed);
	return BARS.flatMap((notes, bar) =>
		notes.map((note, k) => ({
			x: +f(TOOTH + bar * pitch + ((k + 0.5) * pitch) / notes.length),
			y: +f(row(note)),
			note,
			shape: Math.floor(Math.abs(rand()) * SHAPES)
		}))
	);
}

/* The bar lines, in the middle of the gaps between the pictures, and the beats between them,
   which only cross the ruled lines */
function bars({ height, pitch, frame, lead, count }, seed) {
	const rand = random(seed);
	const gap = pitch - frame;
	const foot = TOP + GAP * (ROWS.length - 1);
	let bar = '';
	let beat = '';
	for (let k = 0; k < count; k++) {
		const x = lead + k * pitch - gap / 2;
		if (k) bar += path`M${x + rand() * 0.5} ${4}L${x + rand() * 0.8} ${height - 4}`;
		for (let b = 1; b < 4; b++) {
			const at = x + (b * pitch) / 4;
			beat += path`M${at + rand() * 0.4} ${TOP - 3}L${at + rand() * 0.4} ${foot + 3}`;
		}
	}
	return { bar, beat };
}

/* The card of `count` frames laid out as `layout` */
export function drawCard(count, layout) {
	const size = { ...layout, count };
	const { width, pitch } = size;
	const rules = ROWS.flatMap((_, i) =>
		along([17, width - 6], TOP + i * GAP, 611 + 20 * i, {
			reach: pitch * 1.6,
			overlap: 0,
			wobble: 0.35,
			tilt: 0.2,
			step: 60
		})
	);
	const strip = drawStrip(count, layout);
	return {
		...strip,
		strokes: [...strip.strokes, ...spread(rules, 0.1, 0.6, 'rule')],
		letters: NAMES.map((name, i) => ({ name, y: +f(TOP + i * GAP) })),
		...bars(size, 701),
		shapes: Array.from({ length: SHAPES }, (_, j) => hole(801 + j)),
		holes: holes(size, 811)
	};
}
