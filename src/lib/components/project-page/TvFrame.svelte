<script>
	/*
	 * A 16:9 TV drawn in ink (#lib/components/sketch/TvSketch, which draws itself round the
	 * glass and places it), showing one source, or cycling through three in a loop, unless it is
	 * to `hold` one of them (TvPicture). What it is given to show (`children`, the hero's
	 * power-on) goes in the glass over the picture, so it covers the screen and nothing else.
	 */
	import TvSketch from '../sketch/TvSketch.svelte';
	import TvPicture from './TvPicture.svelte';

	let { srcs, alt, hold = null, eager = false, children } = $props();
</script>

<div class="tv">
	<TvSketch />
	<div class="glass">
		<TvPicture {srcs} {alt} {hold} {eager} />
		{@render children?.()}
	</div>
</div>

<style>
	/* The TV is the drawing's container, so 1cqw there is a hundredth of the TV's width */
	.tv {
		position: relative;
		container-type: inline-size;
	}

	.glass {
		position: relative;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		background: var(--color-device-screen);
	}
</style>
