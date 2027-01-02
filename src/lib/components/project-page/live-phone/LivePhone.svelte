<script module>
	/* What the app is laid out for, in CSS px: the iPhone 15's viewport, and a browser's window
	   (from 900 px on a wide app shows its desktop layout) */
	const PHONE = { w: 393, h: 852 };
	const WINDOW = { w: 1280, h: 720 };
</script>

<script>
	/*
	 * The iPhone of a Shape-shifter (Morph.svelte), running a real phone app: `app` is the demo
	 * build that its repo leaves in static/ (`src`; `says` is the key of the messages it posts,
	 * `title` the frame's and `titleWide` its name in the browser, `open` that of the link to it), the app on a made-up server in
	 * the page. The prerendered page shows `poster`, a screenshot of the same screen; the app
	 * loads after the page and replaces it once its Home is up.
	 *
	 * The app takes the mouse as soon as it is over the phone: PhoneCursor draws a grease pencil
	 * in place of the pointer, and dragging scrolls as a finger would. A frame too small to use
	 * (a phone's layout) never loads it and opens the demo full screen instead, the whole
	 * screen a link to it. `tryable` (bindable) says the phone can be tried, either way: the
	 * app is up in it, or a tap opens it. `shown` says whether the phone is on show: Morph
	 * fades it out for the other devices with the app running on behind it, so that it never
	 * reloads, and out of sight whatever the app is playing is paused. `screen` binds the
	 * screen inside the bezel, as PhoneSketch's does. `onsound` hears when the app begins to
	 * sound and when it stops (true or false, if its demo says so), with a function that
	 * pauses it; `onready` gets the app's window once it is up.
	 *
	 * An app that has a desktop layout can be shown in the browser as well: `at` is where, a box
	 * in px from the screen's corner ({ x, y, w, r }, 16:9). It is the same iframe, laid out for
	 * a window there instead of an iPhone, so what it plays plays on. It fades out, changes, and
	 * fades in again once it has laid itself out anew (`settle`, in ms, for what moves under it
	 * meanwhile), and the phone round it is gone.
	 *
	 * The note (Note.svelte: "try it out", "it's the real app" and an arrow) stands beside the
	 * phone, well clear of it, the words at the top and the arrow running from under them onto
	 * the phone's edge, and is sized from the phone's width: this is its container. It draws
	 * itself the first time the phone is half on screen, shown and can be tried, and from then
	 * on comes and goes with the phone.
	 */
	import { onMount, untrack } from 'svelte';
	import PhoneSketch from '../../sketch/PhoneSketch.svelte';
	import PhoneCursor from './PhoneCursor.svelte';
	import Note from './Note.svelte';

	let {
		app,
		poster,
		shown = true,
		at = null,
		settle = 0,
		tryable = $bindable(false),
		screen = $bindable(),
		onsound,
		onready
	} = $props();

	// The narrowest screen the app is usable in, under the mouse and under a finger. A finger
	// needs its buttons larger: at 220px they are 0.56 of their size, which a tablet's layout
	// gives the phone and no phone's does, the largest one's neither.
	const MIN_LIVE = 150;
	const MIN_TOUCH = 220;

	// How long the app fades for, and how long it takes to lay itself out anew, in ms
	const FADE = 150;
	const RELAY = 250;

	let live = $state();
	let frame = $state();
	let scale = $state(1);
	let small = $state(false);
	let settled = $state(false);
	let failed = $state(false);
	let load = $state(false);
	let ready = $state(false);
	let onScreen = $state(false);
	let drawn = $state(false);
	// The box the app is laid out for (`at` as it was last), null in the phone; and whether it
	// is out of sight while it changes from the one to the other
	let out = $state(null);
	let changing = $state(false);

	// Once loaded the app stays, also when the window narrows; a widened one gets it then
	$effect(() => {
		if (settled && !small && !failed) load = true;
	});

	// The app is up in the phone, or the frame is too small for it and opens it instead
	const can = $derived(ready || small);
	const laid = $derived(out ? WINDOW : PHONE);

	$effect(() => {
		tryable = can;
	});

	$effect(() => {
		if (can && shown && onScreen) drawn = true;
	});

	$effect(() => {
		const next = at;
		if (!next === !untrack(() => out)) {
			out = next;
			changing = false;
			return;
		}
		changing = true;
		const fade = setTimeout(() => (out = next), FADE);
		const back = setTimeout(() => (changing = false), Math.max(FADE + RELAY, settle));
		return () => {
			clearTimeout(fade);
			clearTimeout(back);
		};
	});

	// What plays in the app stops where it is
	function pause() {
		for (const media of frame?.contentDocument?.querySelectorAll('video, audio') ?? [])
			media.pause();
	}

	// Out of sight it does
	$effect(() => {
		if (!shown && !at && ready) pause();
	});

	onMount(() => {
		const min = matchMedia('(pointer: coarse)').matches ? MIN_TOUCH : MIN_LIVE;
		const measure = () => {
			scale = screen.clientWidth / PHONE.w;
			small = screen.clientWidth < min;
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(screen);
		const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), {
			threshold: 0.5
		});
		io.observe(live);

		// After the page, so the demo's data never competes with the article's images
		let timer = 0;
		const start = () => (timer = window.setTimeout(() => (settled = true), 400));
		if (document.readyState === 'complete') start();
		else window.addEventListener('load', start, { once: true });

		const onMessage = (e) => {
			if (e.origin !== location.origin || !frame || e.source !== frame.contentWindow) return;
			const said = e.data?.[app.says];
			if (said === 'ready') {
				ready = true;
				onready?.(frame.contentWindow);
			} else if (said === 'sound') onsound?.(e.data.on, pause);
			else if (said === 'failed') {
				failed = true;
				load = false;
			}
		};
		window.addEventListener('message', onMessage);
		return () => {
			ro.disconnect();
			io.disconnect();
			clearTimeout(timer);
			window.removeEventListener('load', start);
			window.removeEventListener('message', onMessage);
		};
	});
</script>

<div class="live" bind:this={live}>
	<PhoneSketch bind:screen bare={!!out}>
		<img
			class="poster"
			class:hidden={ready}
			src={poster.src}
			alt={poster.alt}
			width="393"
			height="852"
			loading="lazy"
			decoding="async"
		/>
		{#if load}
			<iframe
				bind:this={frame}
				class:ready={ready && !changing}
				src="{app.src}?frame"
				title={out ? app.titleWide : app.title}
				style:width="{laid.w}px"
				style:height="{laid.h}px"
				style:transform={out
					? `translate(${out.x}px, ${out.y}px) scale(${out.w / laid.w})`
					: `scale(${scale})`}
				style:border-radius={out ? `${(out.r * laid.w) / out.w}px` : null}
			></iframe>
		{/if}
		{#if small}
			<a class="open" href={app.src} target="_blank" rel="noopener">
				<span class="visually-hidden">{app.open}</span>
			</a>
		{/if}
	</PhoneSketch>
	{#if ready && frame && !out}
		<PhoneCursor {frame} />
	{/if}

	<div class="note" class:gone={!!out}><Note go={drawn} tap={small} /></div>
</div>

<style>
	/* The container the note is sized against */
	.live {
		position: relative;
		container-type: inline-size;
	}

	.poster {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: opacity 300ms;
	}

	.poster.hidden {
		opacity: 0;
	}

	iframe {
		position: absolute;
		top: 0;
		left: 0;
		border: 0;
		transform-origin: 0 0;
		opacity: 0;
		transition: opacity 150ms;
		pointer-events: none;
	}

	iframe.ready {
		opacity: 1;
		pointer-events: auto;
		transition-duration: 300ms;
	}

	/* (No box of its own: the note is placed from the phone) */
	.note {
		display: contents;
	}

	.note.gone {
		display: none;
	}

	.open {
		position: absolute;
		inset: 0;
	}
</style>
