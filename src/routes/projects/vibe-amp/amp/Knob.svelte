<script module>
	import { path, random, rough } from '#lib/components/sketch/sketch.js';

	/*
	 * The drawing, 96 × 96: the knob, a circle gone over once more, its cap a smaller one in it,
	 * short strokes of knurling round its shaded side, and eleven marks round it from seven
	 * o'clock to five. Worked out once (see sketch.js).
	 */
	const C = 48;
	const SWEEP = 270;
	const circle = (r) => ({ x: C - r, y: C - r, w: 2 * r, h: 2 * r, r: r - 0.05 });
	const polar = (deg, r) => {
		const a = ((deg - 90) * Math.PI) / 180;
		return [C + r * Math.cos(a), C + r * Math.sin(a)];
	};

	function strokes(from, to, step, [r0, r1], seed, jitter) {
		const rand = random(seed);
		let d = '';
		for (let deg = from; deg <= to + 0.01; deg += step) {
			const [a, b] = [
				polar(deg + rand() * jitter, r0 + rand() * 0.3),
				polar(deg + rand() * jitter, r1 + rand() * 0.5)
			];
			d += path`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
		}
		return d;
	}

	const LINES = {
		body: rough(circle(31), 17, { wobble: 0.6, from: 20, over: 14, step: 7, digits: 1 }),
		again: rough(circle(30.3), 29, { wobble: 0.8, from: 120, over: 20, step: 7, digits: 1 }),
		cap: rough(circle(21.5), 31, { wobble: 0.4, from: 60, over: 8, step: 6, digits: 1 }),
		knurl: strokes(62, 218, 5.2, [24.2, 29], 37, 0.8),
		marks: strokes(-SWEEP / 2, SWEEP / 2, SWEEP / 10, [36, 40.5], 41, 0.6)
	};
</script>

<script>
	/*
	 * The amplifier's volume (Amp.svelte): a knob drawn in its ink that turns. Taken hold of, it
	 * follows the pointer round its middle; the arrow keys turn it by a mark. `value` is 0 to 10.
	 */
	let { value = $bindable(7) } = $props();

	let knob = $state();
	// While it is held: the pointer's angle as it was last, and the knob's own, past its ends too
	let held = null;

	const clamp = (v) => Math.min(10, Math.max(0, v));
	const angle = (e) => {
		const r = knob.getBoundingClientRect();
		const [dx, dy] = [e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2];
		return (Math.atan2(dy, dx) * 180) / Math.PI;
	};

	function onpointerdown(e) {
		if (e.button !== 0) return;
		knob.setPointerCapture(e.pointerId);
		held = { at: angle(e), v: value };
	}

	function onpointermove(e) {
		if (!held) return;
		const at = angle(e);
		// The short way round
		const by = ((at - held.at + 540) % 360) - 180;
		held.at = at;
		held.v = Math.min(11, Math.max(-1, held.v + (by * 10) / SWEEP));
		value = clamp(held.v);
	}

	const letGo = () => (held = null);

	const KEYS = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, Home: -10, End: 10 };
	function onkeydown(e) {
		if (!(e.key in KEYS) || e.altKey || e.ctrlKey || e.metaKey) return;
		e.preventDefault();
		value = clamp(Math.round(value) + KEYS[e.key]);
	}
</script>

<div
	class="knob"
	bind:this={knob}
	role="slider"
	tabindex="0"
	aria-label="Volume"
	aria-valuemin="0"
	aria-valuemax="10"
	aria-valuenow={Math.round(value)}
	{onpointerdown}
	{onpointermove}
	onpointerup={letGo}
	onpointercancel={letGo}
	{onkeydown}
>
	<svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
		<circle class="wash" cx={C + 1.2} cy={C + 1.4} r="31" />
		<path class="marks" d={LINES.marks} />
		<path class="body" d={LINES.body} pathLength="1" />
		<path class="again" d={LINES.again} pathLength="1" />
		<path class="knurl" d={LINES.knurl} />
		<path class="cap" d={LINES.cap} pathLength="1" />
		<g class="turn" style:rotate="{(value / 10 - 0.5) * SWEEP}deg">
			<path class="hand" d="M48.2 20.5L47.8 35" />
		</g>
	</svg>
</div>

<style>
	.knob {
		width: 100%;
		border-radius: 50%;
		cursor: grab;
		touch-action: none;
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}

	.knob:active {
		cursor: grabbing;
	}

	.knob:focus-visible {
		outline: 2px solid var(--vr-gold-ink);
		outline-offset: 1px;
	}

	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}

	path {
		fill: none;
		stroke: var(--vr-ink);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.wash {
		fill: var(--vr-page);
	}

	.body {
		stroke-width: 1.1;
	}

	.again {
		stroke-width: 0.7;
		opacity: 0.55;
	}

	.cap {
		stroke-width: 0.7;
	}

	.knurl {
		stroke-width: 0.5;
		opacity: 0.7;
	}

	.marks {
		stroke-width: 0.9;
	}

	.hand {
		stroke-width: 2.6;
	}

	.turn {
		transform-origin: 48px 48px;
	}

	/* Drawn after the meters' windows: the circles, then the short strokes */
	@media (prefers-reduced-motion: no-preference) {
		path[pathLength] {
			stroke-dasharray: 1;
			animation: draw 560ms 640ms cubic-bezier(0.55, 0.1, 0.35, 1) both;
		}

		.marks,
		.knurl,
		.turn {
			animation: fade 400ms 1100ms ease-out backwards;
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
</style>
