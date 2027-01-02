<script>
	/*
	 * The card drawn by hand in graphite round its screenshots (card.js has the lines): a strip's
	 * edges, torn ends and ending frame, the ruled lines over the pictures with the bars and
	 * beats across them, and the tune's holes, filled in with the sketchbook's mint. It covers
	 * the whole strip, behind the frames, in px of the strip as laid out (`size`, which Reel
	 * measures; until then a wide page's, stretched to fit). The holes are a few shapes drawn
	 * once and used again and again. As the card scrolls into view (the reel's --strip timeline)
	 * the pencil runs along it: each stroke drawn in turn, the rest wiped on behind it. Without
	 * scroll-driven animations, or with reduced motion, it is simply drawn.
	 *
	 * move() is told where the card has got to: every hole that has passed the tooth since rings,
	 * in the order they met it, and `onring` hears of each. It is silent while something else on
	 * the page sounds.
	 */
	import { prefersReducedMotion } from 'svelte/motion';
	import { busy } from '../sole.js';
	import { chime } from './chime.js';
	import { drawCard, TOOTH, WIDE } from './card.js';

	let { count, size = WIDE, onring } = $props();
	const uid = $props.id();

	const drawing = $derived(drawCard(count, size));
	const marks = $state([]);

	// Holes met in one frame are this far apart, in seconds, as a hand pulls them through
	const APART = 0.016;
	let was = 0;

	export function move(left) {
		const [from, to] = [Math.min(was, left), Math.max(was, left)];
		const back = left < was;
		was = left;
		const met = drawing.holes
			.map((h, i) => ({ ...h, i }))
			.filter((h) => h.x - TOOTH > from && h.x - TOOTH <= to);
		// More than a bar at once is no pull: the page was laid out anew
		if (!met.length || met.length > 16) return;
		if (back) met.reverse();
		const silent = busy();
		onring?.(met.length);
		met.forEach(({ i, note }, n) => {
			if (!silent) chime(note, n * APART);
			if (!prefersReducedMotion.current)
				marks[i]?.animate(
					{ fill: ['var(--vr-light)', 'var(--vr-wash)'], scale: [1.7, 1] },
					{
						duration: 900,
						delay: n * APART * 1000,
						easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)'
					}
				);
		});
	}
</script>

<svg
	viewBox="0 0 {size.width} {size.height}"
	preserveAspectRatio="none"
	aria-hidden="true"
	focusable="false"
>
	<defs>
		{#each drawing.shapes as d, j (j)}
			<path id="{uid}-hole-{j}" {d} />
		{/each}
	</defs>
	<path
		class="wash wipe"
		d={drawing.wash.d}
		style:--a={drawing.wash.a}
		style:--b={drawing.wash.b}
	/>
	<path class="beat wipe" d={drawing.beat} style:--a={0.2} style:--b={0.7} />
	<path class="bar wipe" d={drawing.bar} style:--a={0.3} style:--b={0.8} />
	{#each drawing.strokes as stroke, i (i)}
		<path
			class="{stroke.kind} drawn"
			d={stroke.d}
			pathLength="1"
			style:--a={stroke.a}
			style:--b={stroke.b}
		/>
	{/each}
	<g class="letters wipe" style:--a={0.1} style:--b={0.3}>
		{#each drawing.letters as { name, y } (y)}
			<text x="9" y={y + 1.9} text-anchor="middle">{name}</text>
		{/each}
	</g>
	<g class="holes wipe" style:--a={0.35} style:--b={1}>
		{#each drawing.holes as h, i (i)}
			<use
				href="#{uid}-hole-{h.shape}"
				style:translate="{h.x}px {h.y}px"
				bind:this={marks[i]}
			/>
		{/each}
	</g>
</svg>

<style>
	/* Graphite, light on the page */
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke: var(--vr-muted);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The edges and the ending frame's box firmest, gone over again lighter, the torn ends
	   finer, the ruling a hair */
	.edge,
	.blank {
		stroke-width: 1.1;
		opacity: 0.85;
	}

	.again {
		stroke-width: 0.8;
		opacity: 0.45;
	}

	.end {
		stroke-width: 0.9;
		opacity: 0.8;
	}

	.rule {
		stroke-width: 0.6;
		opacity: 0.34;
	}

	.beat {
		stroke-width: 0.6;
		opacity: 0.3;
	}

	.bar {
		stroke-width: 0.9;
		opacity: 0.55;
	}

	.letters {
		font: italic 6.5px var(--font-secondary);
		fill: var(--vr-muted);
		stroke: none;
	}

	.holes {
		stroke-width: 0.9;
		stroke-opacity: 0.85;
		fill: var(--vr-wash);
	}

	/* Each is drawn about 0, 0 and moved to its place, so that it grows about its middle */
	.holes use {
		transform-origin: 0 0;
	}

	/* The ending frame's wash, under the pencil of its box */
	.wash {
		fill: var(--vr-wash);
		stroke: none;
	}

	/* Each part takes its share (--a to --b) of the drawing-on, from the reel's top showing a
	   little way up the view until about half of it is in */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.drawn,
			.wipe {
				animation: draw linear both;
				animation-timeline: --strip;
				animation-range: cover calc(4% + var(--a) * 30%) cover calc(4% + var(--b) * 30%);
			}

			.drawn {
				stroke-dasharray: 1;
			}

			.wipe {
				animation-name: wipe;
			}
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

	@keyframes wipe {
		from {
			clip-path: inset(-4px 100% -4px -4px);
		}
		to {
			clip-path: inset(-4px);
		}
	}
</style>
