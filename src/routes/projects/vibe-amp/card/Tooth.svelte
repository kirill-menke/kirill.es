<script>
	/*
	 * The tooth of the music box that the card's holes pass: a fine steel tongue over the ruled
	 * lines, hanging from a screw above the card's edge. It stands still while the card moves
	 * under it (Reel's `over`), TOOTH px from the reel's edge, which hangs 1.25rem into the
	 * page's margin. pluck() has it give way to a hole and spring back.
	 */
	import { prefersReducedMotion } from 'svelte/motion';
	import { TOOTH } from './card.js';

	let tongue = $state();

	export function pluck() {
		if (prefersReducedMotion.current) return;
		tongue.animate(
			{ rotate: ['0deg', '2.2deg', '-1.3deg', '0.6deg', '0deg'] },
			{ duration: 260, easing: 'ease-out' }
		);
	}
</script>

<svg
	viewBox="0 0 20 112"
	aria-hidden="true"
	focusable="false"
	style:left="calc({TOOTH}px - 1.25rem - 10px)"
>
	<path class="tongue" bind:this={tongue} d="M8.6 9L9.4 98.5Q10 101.5 10.6 98.5L11.4 9Z" />
	<circle cx="10" cy="8" r="5" />
	<path class="slot" d="M7.4 10.4L12.6 5.7" />
</svg>

<style>
	svg {
		position: absolute;
		top: -1.05rem;
		width: 20px;
		height: 112px;
		overflow: visible;
		pointer-events: none;
		stroke: var(--vr-ink);
		stroke-width: 1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* It hangs from its screw */
	.tongue {
		transform-origin: 10px 8px;
		fill: var(--vr-page);
	}

	circle {
		fill: var(--vr-wash);
	}

	.slot {
		fill: none;
	}
</style>
