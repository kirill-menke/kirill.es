<script>
	/*
	 * The TV's picture in the Shape-shifter (Morph's `tv`): `still`, and over it the real TV app
	 * once it is up, the demo build's other page (`src`), laid out for its 1920 × 1080 and scaled
	 * to the box it is given. It is loaded when it is `wanted`, and stays. Out of sight (`shown`)
	 * it is paused and can't be reached. The keys reach it once it was clicked, as its remote.
	 * In a window where it would be too small to read (a phone's) it is never loaded.
	 *
	 * `onready` and `onsound` are as the live phone's (LivePhone); `ready` (bindable) says that
	 * it is up.
	 */
	import { onMount, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';

	let { src, still, shown, wanted, ready = $bindable(false), onready, onsound } = $props();

	const WIDTH = 1920;
	const room = new MediaQuery('min-width: 640px');
	let width = $state(0);
	let frame = $state();
	let load = $state(false);

	$effect(() => {
		if (wanted && room.current) load = true;
	});

	const pause = () => frame?.contentWindow?.__vibeamp?.pause();
	$effect(() => {
		if (!shown && untrack(() => ready)) pause();
	});

	onMount(() => {
		const onMessage = (e) => {
			if (e.origin !== location.origin || !frame || e.source !== frame.contentWindow) return;
			const said = e.data?.vibeamp;
			if (said === 'ready') {
				ready = true;
				onready?.(frame.contentWindow);
			} else if (said === 'failed') load = false;
			else if (said === 'sound') onsound?.(e.data.on, pause);
		};
		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	});
</script>

<div class="picture" bind:clientWidth={null, (w) => (width = w)}>
	<img
		src={still.src}
		alt={still.alt}
		width="1280"
		height="720"
		loading="lazy"
		decoding="async"
	/>
	{#if load}
		<iframe
			bind:this={frame}
			class:ready
			class:away={!shown}
			{src}
			title="VibeAmp, the TV app, on the same library"
			inert={!shown}
			style:transform="scale({width / WIDTH})"
		></iframe>
	{/if}
</div>

<style>
	.picture,
	img {
		width: 100%;
		height: 100%;
	}

	img {
		display: block;
		object-fit: cover;
	}

	iframe {
		position: absolute;
		top: 0;
		left: 0;
		width: 1920px;
		height: 1080px;
		border: 0;
		transform-origin: 0 0;
		opacity: 0;
		transition: opacity 300ms;
	}

	iframe.ready {
		opacity: 1;
	}

	/* Behind the phone or the browser it isn't even painted, once it has faded out */
	iframe.away {
		visibility: hidden;
		transition: visibility 0s 500ms;
	}
</style>
