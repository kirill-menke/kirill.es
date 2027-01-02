<script>
	/*
	 * "Shape-shifter": one playback screen that turns into each of an app's `devices`: an
	 * iPhone ('phone'), a TV ('tv'), a browser window ('web'), each with its name, the small
	 * print under it and the paragraph about it (`copy`: a bold lead and the rest). The frame
	 * stretches from one shape to the next while the picture cross-fades. The iPhone is the live
	 * one (live-phone/LivePhone.svelte: the real phone app, its "try it out" note beside it;
	 * `app`, `poster`, `onsound` and `onready` are what it takes): the frame shrinks onto the phone's screen
	 * (measured) and the phone fades in over it; for the TV and the browser it fades out again,
	 * the app running on behind it, so it never reloads.
	 *
	 * The TV is the hero's sketched set (sketch/TvSketch) and the browser is drawn in the same
	 * hand (sketch/BrowserSketch, `address` in its bar): the frame becomes the drawing's screen,
	 * and the set draws itself round it as it arrives. What they show are the snippets `tv` and
	 * `web`. An app that is a desktop one in a wide window (`wide`) is live in the browser as
	 * well: once the frame has become the page, the phone's app fades in on it, the same one,
	 * still playing what it played. `onshow` hears which device is picked, before it is shown,
	 * and whether its app is live there.
	 * `hint(shown)` may write something under the drawn sets, in the stage's room below them.
	 *
	 * Hovering a name, or clicking or tapping it picks that device for good; the keyboard has the
	 * names as one stop, with the arrow keys to pick another, so that the next one is what the
	 * stage shows. Picked, and a change picked so runs 1.5 times as fast as one it makes by itself,
	 * a drawn set's lines and all. Until a device is picked, and while on screen, it moves on by
	 * itself every few seconds, unless the pointer rests on the stage; but once the live phone
	 * can be tried (its app is up, or, on a phone's small stage, a tap opens it: from the
	 * start) it rests on the iPhone and stays there, so that the phone is never taken from
	 * under a finger trying it (a tap gives no hover to pause it), nor its paragraph from
	 * under a reader. Under prefers-reduced-motion it never moves on by itself, and every
	 * change is instant.
	 *
	 * Beside it is the paragraph about the device on show, the other two hidden in its place,
	 * so that the column keeps its height as they cross-fade.
	 */
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fade } from '#lib/motion.js';
	import TvSketch, { PLACE as TV_PLACE } from '../sketch/TvSketch.svelte';
	import BrowserSketch, { PLACE as WEB_PLACE } from '../sketch/BrowserSketch.svelte';
	import LivePhone from './live-phone/LivePhone.svelte';

	let {
		devices,
		app,
		poster,
		address,
		tv,
		web,
		wide = false,
		onsound,
		onready,
		onshow,
		hint
	} = $props();

	// How much faster a change the visitor asks for runs than one it makes by itself
	const QUICK = 1.5;

	/* A drawn set `width` of the stage's 100 wide and centred in it, and the screen its drawing
	   places (`place`: TvSketch's or BrowserSketch's), which the frame lands on; all in the
	   stage's units, as the frame's shapes are */
	function drawn(place, width) {
		const k = width / 100;
		const bottom = (94 - place.height * k) / 2;
		return {
			width,
			bottom,
			screen: {
				x: 50 - width / 2 + (place.x + place.w / 2) * k,
				w: place.w * k,
				h: place.h * k,
				r: place.r * k,
				lift: bottom + (place.height - place.y - place.h) * k
			}
		};
	}
	const SETS = { tv: drawn(TV_PLACE, 100), web: drawn(WEB_PLACE, 94) };
	// The frame's iPhone shape until the live phone's screen is measured
	const PHONE = { x: 33.5, w: 37.8, h: 82, r: 4.3, lift: 6 };

	let turn = $state(0);
	// Whether the visitor has picked a device; from then on it only changes when asked
	let picked = $state(false);
	let seen = $state(false);
	let stage = $state();
	// Whether the live phone can be tried (LivePhone's `tryable`)
	let tryable = $state(false);
	let screen = $state();
	// The live phone's screen in the stage's units, which the frame's iPhone shape ends on, and
	// the stage's unit in px
	let fit = $state();
	let unit = $state(0);
	const shown = $derived(devices[turn].key);
	const quick = $derived(picked ? QUICK : 1);
	// The shape the frame moves to: the live phone's screen, or a drawn set's
	const target = $derived(shown === 'phone' ? (fit ?? PHONE) : SETS[shown].screen);

	// A wide app in the browser's page: the page's box from the phone's screen, in px, once the
	// app is up and as long as it is large enough to be used there
	const USABLE = 480;
	let up = $state(false);
	const fitsPage = $derived(wide && up && !!fit && SETS.web.screen.w * unit >= USABLE);
	const page = $derived.by(() => {
		if (!fitsPage || shown !== 'web') return null;
		const to = SETS.web.screen;
		return {
			x: (to.x - to.w / 2 - (fit.x - fit.w / 2)) * unit,
			y: (fit.lift + fit.h - to.lift - to.h) * unit,
			w: to.w * unit,
			r: to.r * unit
		};
	});
	const live = $derived(shown === 'phone' || !!page);
	// How long the frame takes to get to another shape, in ms (--t)
	const T = 750;

	// The mouse over a name, an arrow key, a click or a tap pick its device, for good. A finger
	// landing on a name (to scroll, maybe) picks nothing: the tap does.
	function pick(i) {
		const { key } = devices[i];
		if (i !== turn || !picked) onshow?.(key, key !== 'web' || fitsPage);
		turn = i;
		picked = true;
	}
	const hovered = (i) => (e) => {
		if (e.pointerType === 'mouse') pick(i);
	};
	const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
	function onkeydown(e) {
		const way = ARROWS[e.key];
		if (!way || e.altKey || e.ctrlKey || e.metaKey) return;
		e.preventDefault();
		const names = e.currentTarget.children;
		const next = (turn + way + devices.length) % devices.length;
		pick(next);
		names[next].focus();
	}

	// A drawn set draws itself (its CSS animations: TvSketchPen's lines, the TV's nameplate and
	// stripes, the browser's address) at the pace of the change that brings it
	function paced(set) {
		for (const a of set.getAnimations({ subtree: true }))
			if (a instanceof CSSAnimation) a.playbackRate = quick;
	}

	// The next device every few seconds until one is picked, unless the pointer rests on the
	// stage or the live phone, on show, can be tried
	$effect(() => {
		if (prefersReducedMotion.current || picked || !seen) return;
		if (tryable && shown === 'phone') return;
		const id = setInterval(() => {
			if (!stage.matches(':hover')) turn = (turn + 1) % devices.length;
		}, 3400);
		return () => clearInterval(id);
	});

	// Measured again whenever the stage or the phone's screen changes size
	$effect(() => {
		if (!screen) return;
		const measure = () => {
			const s = stage.getBoundingClientRect();
			const r = screen.getBoundingClientRect();
			const u = (unit = s.width / 100);
			fit = {
				x: (r.left + r.width / 2 - s.left) / u,
				w: r.width / u,
				h: r.height / u,
				r: parseFloat(getComputedStyle(screen).borderTopRightRadius) / u,
				lift: (s.bottom - r.bottom) / u
			};
		};
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(stage);
		ro.observe(screen);
		return () => ro.disconnect();
	});

	onMount(() => {
		const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), {
			threshold: 0.3
		});
		io.observe(stage);
		return () => io.disconnect();
	});
</script>

<div class="morph" style:--quick={quick}>
	<div class="layout">
		<div
			class="picker"
			role="radiogroup"
			tabindex="-1"
			aria-label="Show the player on"
			{onkeydown}
		>
			{#each devices as d, i (d.key)}
				<button
					class="pick"
					class:on={shown === d.key}
					role="radio"
					aria-checked={shown === d.key}
					tabindex={shown === d.key ? 0 : -1}
					onpointerenter={hovered(i)}
					onclick={() => pick(i)}
				>
					<span class="name">{d.name}</span>
					<span class="sub">{d.sub}</span>
				</button>
			{/each}
		</div>

		<div class="stage" bind:this={stage}>
			{#if shown === 'tv'}
				<div
					class="set"
					style:--set-w={SETS.tv.width}
					style:--set-bottom={SETS.tv.bottom}
					in:fade={{ duration: 250 / quick }}
					out:fade={{ duration: 200 / quick }}
					{@attach paced}
				>
					<TvSketch />
					<div class="glass"></div>
				</div>
			{:else if shown === 'web'}
				<div
					class="set"
					style:--set-w={SETS.web.width}
					style:--set-bottom={SETS.web.bottom}
					in:fade={{ duration: 250 / quick }}
					out:fade={{ duration: 200 / quick }}
					{@attach paced}
				>
					<BrowserSketch {address} />
					<div class="glass"></div>
				</div>
			{/if}
			<div
				class="frame"
				data-shape={shown}
				style:--x={target.x}
				style:--w={target.w}
				style:--h={target.h}
				style:--r={target.r}
				style:--lift={target.lift}
			>
				<div class="layer" class:on={shown === 'tv'} aria-hidden={shown !== 'tv'}>
					{@render tv(shown === 'tv')}
				</div>
				<div class="layer" class:on={shown === 'web'} aria-hidden={shown !== 'web'}>
					{@render web()}
				</div>
			</div>
			<div class="phone" class:on={live} inert={!live}>
				<LivePhone
					{app}
					{poster}
					shown={shown === 'phone'}
					at={page}
					settle={T / quick}
					{onsound}
					onready={(win) => {
						up = true;
						onready?.(win);
					}}
					bind:tryable
					bind:screen
				/>
			</div>
			{#if hint}
				<div class="hint" style:--set-bottom={SETS.tv.bottom}>{@render hint(shown)}</div>
			{/if}
		</div>

		<div class="text">
			{#each devices as d (d.key)}
				<p class:on={shown === d.key} aria-hidden={shown !== d.key}>
					<strong>{d.copy.lead}</strong>
					{d.copy.rest}
				</p>
			{/each}
		</div>
	</div>
</div>

<style>
	.morph {
		container: morph / inline-size;
		/* A little past the target and back, like something elastic */
		--stretch: cubic-bezier(0.34, 1.25, 0.64, 1);
		/* How long a change takes: one the visitor asks for is --quick times as fast */
		--t: calc(750ms / var(--quick));
	}

	.layout {
		display: grid;
		grid-template-areas: 'picker' 'stage' 'text';
		gap: 1.5rem;
	}

	/* Beside the stage, the names and the paragraphs are centred on its height */
	@container morph (width >= 860px) {
		.layout {
			grid-template-areas: 'stage .' 'stage picker' 'stage text' 'stage .';
			grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
			grid-template-rows: 1fr auto auto 1fr;
			gap: 1.75rem 3rem;
			align-items: start;
		}
	}

	/* In a narrow row (a window under 1280px wide) the stage takes more of it, so that the live
	   phone stays close to its full size */
	@container morph (860px <= width < 1100px) {
		.layout {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
	}

	/* The names in a row, closer together where a narrow phone would otherwise send the last
	   of them to a row of its own (the three, with their small print, are about 15rem wide) */
	.picker {
		grid-area: picker;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem clamp(0.75rem, (100cqw - 15.25rem) / 2, 1.75rem);
	}

	/* The devices not on show in the grey of the running text, so that they read as things to
	   pick; the one on show, or pointed at, in ink. A tap is answered by the band swept on
	   behind the name, not by the browser's grey flash over it. */
	.pick {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 0.2rem 0;
		border: 0;
		background: none;
		font: inherit;
		text-align: left;
		cursor: pointer;
		color: var(--vr-muted);
		transition: color 200ms;
		-webkit-tap-highlight-color: transparent;
	}

	.pick:hover,
	.pick.on {
		color: var(--color-font-dark);
	}

	.pick:focus-visible {
		outline: 2px solid var(--vr-gold);
		outline-offset: 4px;
		border-radius: 0.25rem;
	}

	/* On a phone a name steps down with the section's heading (--vr-h2), staying a little
	   larger than the titles under one (the page's --vr-sub), as it is on a wide page */
	.name {
		position: relative;
		isolation: isolate;
		font-family: var(--font-secondary);
		font-style: italic;
		font-size: min(1.45rem, var(--vr-h2) * 0.915);
		line-height: 1.1;
	}

	/* The name on show highlighted as the sketchbook would: a band of its gold (--vr-wash)
	   behind the lower part of the letters, a little crooked, swept on from the left */
	.name::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: auto -0.2em 0.06em -0.12em;
		height: 0.55em;
		border-radius: 0.1em 0.3em 0.18em 0.35em / 0.25em;
		background: var(--vr-wash);
		rotate: -1.5deg;
		clip-path: inset(0 100% 0 0);
		transition: clip-path calc(450ms / var(--quick)) ease-out;
	}

	.on .name::before {
		clip-path: inset(0);
	}

	/* The small print of a device not on show a step lighter than its name */
	.sub {
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		color: var(--vr-muted);
	}

	.pick:not(.on) .sub {
		color: color-mix(in srgb, var(--vr-muted) 62%, transparent);
	}

	/* The stage is as tall as the live phone needs (94 of its 100 wide), so that every shape
	   keeps the same height on the page; the drawn TV and browser are centred in it. The stage
	   is held to a TV of a sensible size and centred in its column. */
	.stage {
		grid-area: stage;
		container-type: inline-size;
		position: relative;
		justify-self: center;
		width: 100%;
		max-width: 46rem;
		aspect-ratio: 100 / 94;
	}

	/* The frame is only a screen: the drawn set's lines are round it, and the live phone's own
	   bezel. Its shape (`target`) sets its middle, size, corner and how high its bottom
	   stands, all in the stage's units. */
	.frame {
		position: absolute;
		left: calc(var(--x) * 1cqw);
		bottom: calc(var(--lift) * 1cqw);
		translate: -50% 0;
		width: calc(var(--w) * 1cqw);
		height: calc(var(--h) * 1cqw);
		overflow: hidden;
		border-radius: calc(var(--r) * 1cqw);
		background: var(--color-device-screen);
		transition-property: left, width, height, border-radius, bottom, opacity;
		transition-duration: var(--t), var(--t), var(--t), var(--t), var(--t), 0s;
		transition-timing-function: var(--stretch);
	}

	/* Once on the live phone's screen, the frame gives way to the phone over it */
	.frame[data-shape='phone'] {
		opacity: 0;
		transition-delay: 0s, 0s, 0s, 0s, 0s, var(--t);
	}

	/* A drawn set, under the frame, round the screen the frame lands on: its stand-in for that
	   screen (.glass, which the drawing places) gives the set its height. It is only a
	   drawing, so the pointer goes through it to the stage and the phone. */
	.set {
		position: absolute;
		left: 50%;
		bottom: calc(var(--set-bottom) * 1cqw);
		width: calc(var(--set-w) * 1cqw);
		translate: -50% 0;
		container-type: inline-size;
		pointer-events: none;
	}

	.set .glass {
		aspect-ratio: 16 / 9;
	}

	.layer {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		pointer-events: none;
		transition: opacity calc(var(--t) * 0.55) ease;
	}

	.layer > :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.layer.on {
		opacity: 1;
		pointer-events: auto;
	}

	/* The live phone, standing where the frame's iPhone shape ends: left of the middle, with
	   room for its note on the right, and centred in the stage's height. It fades in over the
	   frame as that arrives, and out as soon as the frame sets off again. */
	.phone {
		position: absolute;
		left: 12cqw;
		top: 50%;
		width: 43cqw;
		translate: 0 -50%;
		opacity: 0;
		transition: opacity calc(var(--t) * 0.4) ease;
	}

	.phone.on {
		opacity: 1;
		transition-duration: calc(var(--t) * 0.5);
		transition-delay: calc(var(--t) * 0.45);
	}

	/* (It lies over the phone, which takes the pointer) */
	.hint {
		position: absolute;
		left: 0;
		right: 0;
		top: calc((94 - var(--set-bottom)) * 1cqw);
		pointer-events: none;
	}

	/* All three paragraphs in one place, so that the column is always as tall as the longest:
	   the one about the device on show fades in as the last one fades out (hidden once out) */
	.text {
		grid-area: text;
		display: grid;
	}

	.text p {
		grid-area: 1 / 1;
		margin: 0;
		opacity: 0;
		visibility: hidden;
		transition-property: opacity, visibility;
		transition-duration: calc(var(--t) * 0.3);
		transition-timing-function: ease-in;
	}

	.text p.on {
		opacity: 1;
		visibility: visible;
		transition-duration: calc(var(--t) * 0.45), 0s;
		transition-delay: calc(var(--t) * 0.25), 0s;
		transition-timing-function: ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		.frame,
		.layer,
		.phone,
		.name::before,
		.text p {
			transition: none;
		}
	}
</style>
