<script>
	/*
	 * A hand-written note under the box below the hero's TV, pointing at something on it: the
	 * `words`, then the "try it out" note's gold brush arrow (sketch/BrushArrow) along `arrow`,
	 * both in px of a box `w` wide and 50 high, the words' baseline at 41 and from `x` on. It
	 * sits inside what it points at, so it follows that wherever the box puts it: the arrow's
	 * tip, `tip` in from the left, ends under its middle, and the note hangs `below` it (a
	 * length: by default 1.1rem, less the 2 px that the drawn lines run inside their box). It is
	 * written `after` ms, once what it points at is in.
	 */
	import BrushArrow from '../sketch/BrushArrow.svelte';

	let {
		words,
		arrow,
		tip,
		x = 0,
		w = 240,
		below = 'calc(1.1rem - 2px)',
		after = 1600
	} = $props();
</script>

<svg
	class="note"
	viewBox="0 0 {w} 50"
	aria-hidden="true"
	focusable="false"
	style:--w={w}
	style:--tip={tip}
	style:--below={below}
	style:--after="{after}ms"
>
	<text {x} y="41">{words}</text>
	<BrushArrow d={arrow} max={4.6} head={10} spread={0.55} seed={7} />
</svg>

<style>
	/* Below the box, its arrow ending just under what it points at. A unit of its box is a px
	   (--u), on a narrow set 5/6 of one. */
	.note {
		--u: 1px;
		position: absolute;
		left: calc(50% - var(--tip) * var(--u));
		top: calc(100% + var(--below));
		width: calc(var(--w) * var(--u));
		height: calc(50 * var(--u));
		overflow: visible;
		pointer-events: none;
		color: var(--color-font-dark);
		letter-spacing: 0;
	}

	text {
		font-family: var(--font-secondary);
		font-style: italic;
		font-size: 17px;
		fill: currentColor;
	}

	/* The words, then the arrow drawn up and its head */
	@media (prefers-reduced-motion: no-preference) {
		text {
			animation: write 500ms var(--after) ease-out backwards;
		}

		.note :global(.stroke) {
			stroke-dasharray: 1;
			animation: draw 600ms calc(var(--after) + 300ms) cubic-bezier(0.55, 0.1, 0.35, 1)
				backwards;
		}

		.note :global(.head) {
			stroke-dasharray: 1;
			animation: draw 200ms calc(var(--after) + 900ms) ease-out backwards;
		}
	}

	@keyframes write {
		from {
			opacity: 0;
			translate: 0 4px;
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

	/* So that the note's start stays on screen */
	@container (max-width: 640px) {
		.note {
			--u: calc(1px * 5 / 6);
		}
	}
</style>
