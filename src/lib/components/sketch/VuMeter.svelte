<script module>
	import { path, random, rough, spline } from './sketch.js';

	/*
	 * The drawing, 168 × 96: a window with tight corners, the scale on an arc round a pivot under
	 * the window's foot, and the cap the needle comes out of. Worked out once (see sketch.js).
	 */
	const W = 168;
	const H = 96;
	const PIVOT = [W / 2, 107];
	const RADIUS = 78;
	// How far the needle swings either way, in degrees
	const SWING = 47;

	/* Where a VU meter has its marks: the needle's way is proportional to the voltage, with +3 at
	   its end, so they stand closer and closer together towards the left */
	const way = (db) => 10 ** ((db - 3) / 20);
	const MARKS = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3];
	const LABELS = { '-20': '20', '-10': '10', '-5': '5', '-3': '3', 0: '0', 3: '3' };

	const turn = (k) => ((k * 2 - 1) * SWING * Math.PI) / 180;
	const at = (k, r) => [PIVOT[0] + r * Math.sin(turn(k)), PIVOT[1] - r * Math.cos(turn(k))];

	// A stretch of the arc as drawn by hand
	function arc(from, to, r, seed, wobble = 0.35) {
		const rand = random(seed);
		const n = Math.max(3, Math.round((to - from) * 16));
		return spline(
			Array.from({ length: n + 1 }, (_, i) =>
				at(from + ((to - from) * i) / n, r + rand() * wobble)
			),
			1
		);
	}

	function marks(seed) {
		const rand = random(seed);
		return MARKS.map((db) => {
			const k = way(db);
			const long = db in LABELS;
			const [a, b] = [at(k, RADIUS), at(k + rand() * 0.003, RADIUS + (long ? 7 : 4.5))];
			return path`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
		}).join('');
	}

	const draw = (seed) => ({
		edge: rough({ x: 1, y: 1, w: W - 2, h: H - 2, r: 6 }, seed, {
			wobble: 0.6,
			from: 24,
			over: 12,
			step: 7,
			digits: 1
		}),
		again: rough({ x: 1.9, y: 2.1, w: W - 3.6, h: H - 3.8, r: 6 }, seed + 9, {
			wobble: 0.7,
			from: 190,
			over: 20,
			step: 7,
			digits: 1
		}),
		scale: arc(0, 1, RADIUS, seed + 2),
		// The stretch over 0, gone over in a broad stroke
		hot: arc(way(0), 1, RADIUS + 2.4, seed + 3, 0.2),
		marks: marks(seed + 4),
		// The cap over the pivot: a low dome on the window's foot
		cap: `M${W / 2 - 21} ${H - 1.5}c2 -8 10 -12.5 21 -12.5s19 4.5 21 12.5`
	});

	const DRAWN = [draw(61), draw(83)];
	// Where the numbers stand, over their marks
	const NUMBERS = Object.entries(LABELS).map(([db, text]) => {
		const [x, y] = at(way(+db), RADIUS + 12.5);
		return { x: +x.toFixed(1), y: +y.toFixed(1), text };
	});
</script>

<script>
	/*
	 * A VU meter of the amplifier on the VibeAmp page and its tile, drawn in ink: the window lit
	 * from behind in the sketchbook's mint (--vr-wash), its scale, and the needle, which `needle`
	 * binds for whoever turns it: its --k is how far it has swung, 0 at rest and 1 at +3.
	 *
	 * It is drawn as the page loads, and comes on with the hero's TV; `still`, it is simply there.
	 */
	let { side = 0, still = false, needle = $bindable() } = $props();

	const lines = $derived(DRAWN[side]);
</script>

<svg
	class:pen={!still}
	viewBox="0 0 {W} {H}"
	aria-hidden="true"
	focusable="false"
	style:--swing="{SWING}deg"
>
	<rect class="lamp" x="3.5" y="3.5" width={W - 5} height={H - 5} rx="6" />
	<path class="hot" d={lines.hot} pathLength="1" />
	<path class="scale" d={lines.scale} pathLength="1" />
	<path class="marks" d={lines.marks} pathLength="1" />
	<g class="words">
		{#each NUMBERS as n (n.x)}
			<text x={n.x} y={n.y + 2.5} text-anchor="middle">{n.text}</text>
		{/each}
		<text class="vu" x={W / 2} y="66" text-anchor="middle">VU</text>
	</g>
	<!-- The needle and its shadow, held to the window -->
	<svg x="2" y="2" width={W - 4} height={H - 4} viewBox="2 2 {W - 4} {H - 4}">
		<g class="needle" bind:this={needle} style:transform-origin="{PIVOT[0]}px {PIVOT[1]}px">
			<path
				class="shadow"
				d="M{PIVOT[0] + 2.5} {PIVOT[1]}L{PIVOT[0] + 2.5} {PIVOT[1] - RADIUS + 2}"
			/>
			<path
				class="hand"
				d="M{PIVOT[0] - 1.2} {PIVOT[1]}L{PIVOT[0] - 0.4} {PIVOT[1] -
					RADIUS -
					3}h0.8L{PIVOT[0] + 1.2} {PIVOT[1]}z"
			/>
		</g>
	</svg>
	<path class="cap" d={lines.cap} />
	<path class="edge" d={lines.edge} pathLength="1" />
	<path class="edge again" d={lines.again} pathLength="1" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	svg > svg {
		overflow: hidden;
	}

	path {
		fill: none;
		stroke: var(--vr-ink);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.lamp {
		fill: var(--vr-wash);
	}

	.edge {
		stroke-width: 0.9;
	}

	.again {
		stroke-width: 0.6;
		opacity: 0.5;
	}

	.scale {
		stroke-width: 0.9;
	}

	.marks {
		stroke-width: 0.8;
	}

	.hot {
		stroke: var(--vr-light);
		stroke-width: 4.5;
		stroke-linecap: butt;
		opacity: 0.55;
	}

	.cap {
		fill: color-mix(in srgb, var(--vr-ink) 88%, transparent);
		stroke: none;
	}

	text {
		font: italic 8.5px var(--font-secondary);
		fill: var(--vr-ink);
	}

	.vu {
		font-size: 13px;
	}

	.needle {
		rotate: calc(var(--swing) * (2 * var(--k, 0) - 1));
	}

	.hand {
		fill: var(--vr-ink);
		stroke: none;
	}

	.shadow {
		stroke-width: 2;
		opacity: 0.1;
	}

	/* Drawn after the amplifier's outline, in the order of the sets' pens; the lamp comes on as
	   the TV over it does (the hero's --power-at), and the needles kick with it and fall back */
	@media (prefers-reduced-motion: no-preference) {
		.pen path[pathLength] {
			stroke-dasharray: 1;
			animation: draw 560ms var(--at, 440ms) cubic-bezier(0.55, 0.1, 0.35, 1) both;
		}

		.pen .again {
			--at: 600ms;
		}

		.pen .scale {
			--at: 760ms;
		}

		.pen .marks,
		.pen .hot {
			--at: 900ms;
		}

		.pen .words {
			animation: fade 400ms 1100ms ease-out backwards;
		}

		.pen .lamp {
			animation: glow 500ms calc(var(--power-at, 1120ms) + 150ms) ease-out backwards;
		}

		.pen .needle {
			animation: kick 1400ms calc(var(--power-at, 1120ms) + 150ms) backwards;
		}
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			visibility: hidden;
		}
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	@keyframes glow {
		from {
			fill: transparent;
		}
	}

	@keyframes kick {
		from,
		to {
			--k: 0;
		}
		22% {
			--k: 0.4;
			animation-timing-function: cubic-bezier(0.3, 0, 0.5, 1);
		}
		60% {
			--k: -0.01;
		}
		72% {
			--k: 0.016;
		}
	}

	/* So that it can be animated */
	@property --k {
		syntax: '<number>';
		inherits: false;
		initial-value: 0;
	}
</style>
