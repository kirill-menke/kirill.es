<script module>
	import { random, rough } from '#lib/components/sketch/sketch.js';

	/*
	 * The drawing, in px of each part as it is measured. The bar itself is BarSketch's; the
	 * display's edge runs 1 in from its box; each grille is a patch hatched both ways inside a
	 * light edge. The hand's wobble is seeded (see sketch.js).
	 */
	const f = (v) => v.toFixed(1);
	const drawDisplay = (w, h) =>
		rough({ x: 1, y: 1, w: w - 2, h: h - 2, r: 6 }, 5, {
			wobble: 0.6,
			from: 24,
			over: 12,
			step: 7,
			digits: 1
		});

	const drawGrille = (w, h, side) => ({
		edge: rough({ x: 1, y: 1, w: w - 2, h: h - 2, r: 5 }, 31 + side, {
			wobble: 0.5,
			from: 12,
			over: 8,
			step: 6,
			digits: 1
		}),
		mesh: crosshatch(w, h, 41 + side)
	});

	/* Lines both ways across a patch `gap` apart, up to the right (x + y = c) and then down to
	   the right (x - y = c), each stopping a little short of the patch's edge or running a
	   little past it, as a quick hand does */
	function crosshatch(w, h, seed, gap = 7) {
		const rand = random(seed);
		const [x0, y0, x1, y1] = [3, 3, w - 3, h - 3];
		const lines = [];
		for (const up of [true, false]) {
			const [from, to] = up ? [x0 + y0, x1 + y1] : [x0 - y1, x1 - y0];
			for (let c = from + gap / 2; c < to; c += gap) {
				const at = (x) => [x, up ? c - x : x - c];
				const a = at(up ? Math.max(x0, c - y1) : Math.max(x0, c + y0));
				const b = at(up ? Math.min(x1, c - y0) : Math.min(x1, c + y1));
				const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
				if (length < 4) continue;
				const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
				const [early, late] = [rand() * 1.4, rand() * 1.4];
				lines.push(
					`M${f(a[0] - ux * early)} ${f(a[1] - uy * early)}L${f(b[0] + ux * late)} ${f(b[1] + uy * late)}`
				);
			}
		}
		return lines;
	}
</script>

<script>
	/*
	 * The soundbar under the hero's TV, drawn in ink by the hand that drew the TV as the page
	 * loads: a wobbly outline gone over twice round a cream wash slightly off it, the display's
	 * edge, a speaker grille either side hatched both ways and hatching along its shaded side.
	 * Then the display's readout and legends are written in by hand, one by one: Direct Play
	 * and what reaches the TV untouched, in four columns (video, HDR, audio, subtitles). The
	 * last legend, TRANSCODE, stays faint, never gone over in ink, and a hand-written note
	 * points at it (UnderNote).
	 *
	 * The bar is given the TV's width and its outline runs under the TV's (BarSketch). Each part
	 * is drawn once it is measured, in an SVG of its size that lets the pointer through and may
	 * draw past its edges; until then (as when prerendering) the readout and legends are there
	 * undrawn. On a narrow set the display takes the whole bar, the legends spread across it
	 * under the readout, TRANSCODE at the right end; on a phone it holds the legends alone,
	 * without the readout.
	 */
	import BarSketch, { MARGIN } from '#lib/components/sketch/BarSketch.svelte';
	import UnderNote from '#lib/components/project-page/UnderNote.svelte';

	// From the note's end up to just under the bar, below TRANSCODE
	const ARROW = 'M204 36C222 35 230 24 232 6';
	const lit = ['HEVC', 'AV1', 'HDR10', 'Dolby Vision', 'DD+', 'Atmos', 'PGS'];

	let bodyW = $state(0);
	let bodyH = $state(0);
	let displayW = $state(0);
	let displayH = $state(0);
	const grilles = $state([
		{ w: 0, h: 0 },
		{ w: 0, h: 0 }
	]);
</script>

{#snippet art(draw, w, h, side)}
	{#if w && h}
		<svg
			class="art"
			viewBox="0 0 {w} {h}"
			preserveAspectRatio="none"
			aria-hidden="true"
			focusable="false"
		>
			{@render draw(w, h, side)}
		</svg>
	{/if}
{/snippet}

{#snippet display(w, h)}
	<path class="edge" d={drawDisplay(w, h)} pathLength="1" />
{/snippet}

{#snippet grille(w, h, side)}
	{@const lines = drawGrille(w, h, side)}
	<path class="edge grille-edge" d={lines.edge} pathLength="1" />
	{#each lines.mesh as d, i (i)}
		<path class="mesh" {d} pathLength="1" style:--i={i} />
	{/each}
{/snippet}

{#snippet speaker(side)}
	<span
		class="grille"
		aria-hidden="true"
		bind:clientWidth={grilles[side].w}
		bind:clientHeight={grilles[side].h}
	>
		{@render art(grille, grilles[side].w, grilles[side].h, side)}
	</span>
{/snippet}

<div class="body" style:margin-inline={MARGIN} bind:clientWidth={bodyW} bind:clientHeight={bodyH}>
	<BarSketch w={bodyW} h={bodyH} />
	{@render speaker(0)}
	<div class="display" bind:clientWidth={displayW} bind:clientHeight={displayH}>
		{@render art(display, displayW, displayH)}
		<p class="readout" style="--i: 0">
			<span class="play" aria-hidden="true"></span><span class="name">Direct Play</span>
		</p>
		<ul aria-label="Played as is">
			{#each lit as name, i (name)}
				<li style="--i: {i + 1}">
					<span class="name">{name}</span>
				</li>
			{/each}
			<li class="off" style="--i: {lit.length + 1}">
				<span class="name">Transcode</span><span class="visually-hidden">: never on</span>
				<UnderNote words="the one that never lights up" arrow={ARROW} tip={232} />
			</li>
		</ul>
	</div>
	{@render speaker(1)}
</div>

<style>
	/* The line runs 1.5 px inside the bar's box (drawBody), which reaches out past the bar by
	   as much (its inline margin), so that the line runs along the bar's edges. Written in the
	   notes' italic serif. */
	.body {
		position: relative;
		display: flex;
		align-items: stretch;
		gap: 0.6rem;
		padding: 0.4rem;
		color: var(--vr-ink);
		font-family: var(--font-secondary);
		font-style: italic;
	}

	.art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.grille {
		position: relative;
		flex: 1;
		min-width: 1.5rem;
	}

	.display {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.25rem;
		padding: 0.55rem 0.9rem;
	}

	/* Over the drawing, which comes first; bigger than a display's type, as handwriting is,
	   and a little uneven */
	.readout {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		font-size: 1.3rem;
		line-height: 1.1;
		letter-spacing: 0.01em;
		white-space: nowrap;
	}

	.play {
		width: 0;
		height: 0;
		border-left: 0.5rem solid currentColor;
		border-block: 0.3rem solid transparent;
	}

	ul {
		position: relative;
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-rows: auto auto;
		grid-auto-flow: column;
		gap: 0.1rem 1rem;
		font-size: 0.82rem;
		line-height: 1.15;
		letter-spacing: 0.01em;
		white-space: nowrap;
	}

	/* Boxes for the words to be written into */
	.name {
		display: inline-block;
	}

	.readout .name,
	li:nth-child(odd) .name {
		rotate: -2deg;
	}

	li:nth-child(3n) .name {
		rotate: 1.5deg;
		translate: 0 1px;
	}

	/* The note hangs from TRANSCODE */
	li.off {
		position: relative;
		color: color-mix(in srgb, var(--vr-ink) 30%, transparent);
	}

	/* On a narrow set the display takes the whole bar, its writing a little smaller, and
	   the legends a line of their own, spread across it */
	@container (max-width: 640px) {
		.grille {
			display: none;
		}

		.display {
			flex: 1;
			gap: 0.35rem 1rem;
			padding: 0.5rem 0.7rem;
		}

		.readout {
			font-size: 1.1rem;
		}

		ul {
			flex: 1 0 100%;
			justify-content: space-between;
			gap: 0.05rem 0.6rem;
			font-size: 0.74rem;
		}
	}

	/* On a phone (the window, not the set: a set this narrow also stands beside the features
	   on a small desktop) the display holds the legends alone, written as large as it has
	   room for: the readout over them made too much writing for so small a bar */
	@media (width < 640px) {
		.display {
			padding: 0.55rem 0.8rem;
		}

		.readout {
			display: none;
		}

		ul {
			gap: 0.1rem 0.6rem;
			font-size: clamp(0.74rem, 3.7cqw, 0.92rem);
		}
	}

	/* The bar's pen (BarSketch), 0.9 for the display's edge as for a sketched TV's screen */
	path {
		fill: none;
		stroke: var(--vr-ink);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.edge {
		stroke-width: 0.9;
	}

	.grille-edge {
		stroke-width: 0.6;
		opacity: 0.6;
	}

	.mesh {
		stroke-width: 0.5;
		opacity: 0.5;
	}

	@media (prefers-reduced-motion: no-preference) {
		/* Drawn in order, as the sketched TV is: after the bar's outline (BarSketch) the
		   display's edge, the grilles' edges and their hatching one way then the other */
		path {
			stroke-dasharray: 1;
			animation: draw 720ms var(--at, 0ms) cubic-bezier(0.55, 0.1, 0.35, 1) both;
		}

		.edge {
			--at: 440ms;
			animation-duration: 560ms;
		}

		.grille-edge {
			--at: 600ms;
			animation-duration: 320ms;
		}

		/* Stroke after stroke, 9.6ms apart */
		.mesh {
			--at: calc(760ms + var(--i) * 9.6ms);
			animation-duration: 48ms;
			animation-timing-function: linear;
		}

		/* Then the pen writes in the readout and the legends, one by one, TRANSCODE last, as
		   quickly as the lines are drawn */
		.readout,
		li .name {
			animation: write 304ms calc(0.56s + var(--i) * 88ms) ease-out backwards;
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

	/* Left to right behind a soft edge, as the ink runs from the pen */
	@keyframes write {
		from {
			mask: linear-gradient(90deg, #000 40%, transparent 60%) 100% 0 / 250% 100% no-repeat;
		}
		to {
			mask: linear-gradient(90deg, #000 40%, transparent 60%) 0 0 / 250% 100% no-repeat;
		}
	}
</style>
