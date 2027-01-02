<script module>
	import { random, rough } from './sketch.js';
	import { SIDES } from './TvSketch.svelte';

	/*
	 * The drawing, in px of the bar as it is measured. The line runs 1.5 in from the bar's edges
	 * and is gone over once more a little inside it, round a cream wash slipped to the right and
	 * down. The hand's wobble is seeded (see sketch.js).
	 */
	const f = (v) => v.toFixed(1);
	// Rounder corners on a taller bar
	const corner = (h) => Math.min(12, h / 3.2);

	function drawBody(w, h) {
		const r = corner(h);
		const line = { x: 1.5, y: 1.5, w: w - 3, h: h - 3, r };
		const length = 2 * (line.w + line.h - 4 * r) + 2 * Math.PI * r;
		return {
			wash: { x: 4, y: 3.5, w: w - 3, h: h - 3, r },
			body: rough(line, 7, { wobble: 1, from: 30, over: 26, step: 9, digits: 1 }),
			again: rough({ x: 2, y: 2.2, w: w - 3.8, h: h - 4, r }, 23, {
				wobble: 1.4,
				from: length * 0.62,
				over: 44,
				step: 9,
				digits: 1
			}),
			shade: shading(w, h, r, 11)
		};
	}

	// Short strokes inside the line along the base, from under the display on, and on up the
	// right end: the side in shade, as on the sketched TV
	function shading(w, h, r, seed) {
		const rand = random(seed);
		const strokes = [];
		for (let x = w * 0.45; x < w - r - 1; x += 4.4) {
			const y = h - 2.7 + rand() * 0.3;
			strokes.push(`M${f(x)} ${f(y)}l${f(3.2 + rand() * 0.4)} ${f(-3.3 - rand() * 0.3)}`);
		}
		for (let y = h - r - 1; y > h * 0.3; y -= 4.4) {
			const x = w - 6.1 + rand() * 0.3;
			strokes.push(`M${f(x)} ${f(y)}l${f(3.3 + rand() * 0.3)} ${f(-3.2 - rand() * 0.4)}`);
		}
		return strokes;
	}

	/** The inline margins that put the outline of a bar as wide as the sketched TV over it under
	 *  the TV's: as far in from either side as that runs, less the line's 1.5 */
	export const MARGIN = `calc(${SIDES[0]}% - 1.5px) calc(${SIDES[1]}% - 1.5px)`;
</script>

<script>
	/*
	 * A low box under the hero's TV (VibeReel's soundbar, VibeAmp's amplifier), drawn in ink by
	 * the hand that drew the TV as the page loads: a wobbly outline gone over twice round a cream
	 * wash slightly off it, and hatching along its shaded side. It is laid over the box it is
	 * drawn for, `w` by `h` px (nothing until that is measured), behind what that holds, lets
	 * the pointer through and may draw past its edges. `still`, it is simply there.
	 */
	let { w, h, still = false } = $props();

	const lines = $derived(w && h ? drawBody(w, h) : null);
</script>

{#if lines}
	<svg
		class:pen={!still}
		viewBox="0 0 {w} {h}"
		preserveAspectRatio="none"
		aria-hidden="true"
		focusable="false"
	>
		<rect
			class="wash"
			x={lines.wash.x}
			y={lines.wash.y}
			width={lines.wash.w}
			height={lines.wash.h}
			rx={lines.wash.r}
		/>
		<path class="line" d={lines.body} pathLength="1" />
		<path class="line again" d={lines.again} pathLength="1" />
		{#each lines.shade as d, i (i)}
			<path class="shade" {d} pathLength="1" style:--i={i} />
		{/each}
	</svg>
{/if}

<style>
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.wash {
		fill: color-mix(in srgb, var(--vr-cream) 92%, transparent);
	}

	/* The sketched TV's pen, as heavy in px as it draws a hero-sized set: about 1.1 the
	   outline, 0.7 gone over and 0.5 the hatching (TvSketchPen), so that set and bar read as one
	   drawing */
	path {
		fill: none;
		stroke: var(--vr-ink);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.line {
		stroke-width: 1.1;
	}

	.again {
		stroke-width: 0.7;
		opacity: 0.55;
	}

	.shade {
		stroke-width: 0.5;
		opacity: 0.7;
	}

	/* The outline, again, then the shading, stroke after stroke, 5.6ms apart */
	@media (prefers-reduced-motion: no-preference) {
		.pen path {
			stroke-dasharray: 1;
			animation: draw 720ms var(--at, 0ms) cubic-bezier(0.55, 0.1, 0.35, 1) both;
		}

		.pen .again {
			--at: 280ms;
		}

		.pen .shade {
			--at: calc(960ms + var(--i) * 5.6ms);
			animation-duration: 48ms;
			animation-timing-function: linear;
		}
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			/* Not even a round cap's dot before the pen comes down */
			visibility: hidden;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
