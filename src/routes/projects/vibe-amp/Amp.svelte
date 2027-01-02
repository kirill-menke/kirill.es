<script>
	/*
	 * The amplifier under the hero's TV, drawn in ink by the hand that drew the TV as the page
	 * loads (sketch/BarSketch): a play key, two VU meters (sketch/VuMeter), a lamp for everything it
	 * plays, and the volume (amp/Knob). One lamp never lights, SILENCE, and a note
	 * says so.
	 *
	 * It works: the key plays `song` ({ src, title, artist }) and the meters go by what is heard,
	 * each by its side of the sound after the volume, as on a real one: the needle moves in
	 * proportion to the voltage, reaches a steady tone's mark in 300 ms and passes it by a
	 * little. `on` (bindable) says whether it plays, from the press on, so that a second one
	 * takes it back while it loads. Nothing is loaded before the key is pressed.
	 *
	 * On a narrow set the lamps are a row of their own under the rest. On a phone, which has
	 * keys for its volume, the knob goes and the meters stand over the key and the lamps.
	 */
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import BarSketch, { MARGIN } from '#lib/components/sketch/BarSketch.svelte';
	import VuMeter from '#lib/components/sketch/VuMeter.svelte';
	import UnderNote from '#lib/components/project-page/UnderNote.svelte';
	import Knob from './amp/Knob.svelte';
	import PlayKey from './PlayKey.svelte';
	import { take, leave } from './sole.js';

	let { song, on = $bindable(false) } = $props();

	const LAMPS = ['FLAC', 'MP3', 'Atmos', 'DD+', 'AAC 5.1', 'DTS', 'Opus'];
	// The notes' arrows: from before the words up to the key, and from after them up to the lamp
	const TO_KEY = 'M34 36C20 35 12 24 10 6';
	const TO_LAMP = 'M212 36C229 35 237 24 239 6';

	let w = $state(0);
	let h = $state(0);
	let key = $state();
	let silence = $state();
	// What the notes point at stands over the amplifier's foot, and they hang under that
	const under = (e) => {
		if (!w || !h || !e) return '1.5rem';
		let y = e.offsetHeight;
		for (let n = e; n && !n.classList.contains('amp'); n = n.offsetParent) y += n.offsetTop;
		return `${h - y + 3}px`;
	};
	let volume = $state(7);
	const level = $derived((volume / 10) ** 2);
	const needles = $state([null, null]);

	let audio;
	// { context, gain, sides: [{ node, data }] }, from the first press on
	let circuit;
	let frame = 0;

	// What a meter shows as 0: the song's loud passages with the knob where it is at first. Turned
	// all the way up it is the song as it is, and the needles lie at their ends.
	const ZERO = 0.1;
	// The needle as a spring: 300 ms to 99% of a steady tone, 1.5% past it
	const STIFF = 190;
	const DAMP = 21.5;
	const swing = [0, 1].map(() => ({ x: 0, v: 0 }));

	function wire() {
		const context = new AudioContext();
		const gain = new GainNode(context, { gain: level });
		const split = context.createChannelSplitter(2);
		context.createMediaElementSource(audio).connect(gain);
		gain.connect(context.destination);
		gain.connect(split);
		const sides = [0, 1].map((side) => {
			const node = context.createAnalyser();
			node.fftSize = 1024;
			split.connect(node, side);
			return { node, data: new Float32Array(node.fftSize) };
		});
		circuit = { context, gain, sides };
	}

	$effect(() => {
		if (on) circuit.gain.gain.setTargetAtTime(level, circuit.context.currentTime, 0.02);
	});

	let last = 0;
	function tick(now) {
		const dt = Math.min(0.05, (now - last) / 1000 || 0);
		last = now;
		let rest = !on;
		circuit.sides.forEach(({ node, data }, side) => {
			let goal = 0;
			if (on) {
				node.getFloatTimeDomainData(data);
				let sum = 0;
				for (const s of data) sum += s * s;
				// 0 is at 1/1.413 of the way, +3 at its end
				goal = Math.min(1.06, Math.sqrt(sum / data.length) / ZERO / 1.413);
			}
			const s = swing[side];
			for (let left = dt; left > 0; left -= 0.004) {
				const step = Math.min(left, 0.004);
				s.v += ((goal - s.x) * STIFF - s.v * DAMP) * step;
				s.x = Math.max(-0.01, s.x + s.v * step);
			}
			if (rest && Math.abs(s.x) < 0.002 && Math.abs(s.v) < 0.01) s.x = s.v = 0;
			else rest = false;
			needles[side]?.style.setProperty('--k', s.x.toFixed(4));
		});
		frame = rest ? 0 : requestAnimationFrame(tick);
		if (rest) circuit.context.suspend();
	}

	function pause() {
		audio?.pause();
	}

	async function toggle() {
		if (on) return pause();
		if (!audio) {
			audio = new Audio(song.src);
			audio.addEventListener('pause', stopped);
			audio.addEventListener('ended', () => (audio.currentTime = 0));
			wire();
		} else if (audio.error) audio.load(); // it couldn't be fetched the last time
		on = true;
		take(pause);
		last = performance.now();
		if (!frame && !prefersReducedMotion.current) frame = requestAnimationFrame(tick);
		try {
			await Promise.all([circuit.context.resume(), audio.play()]);
		} catch {
			// Taken back while it loaded, or it can't be fetched
			if (audio.paused || audio.error) stopped();
		}
	}

	function stopped() {
		on = false;
		leave(pause);
		// The needles fall back first, if they moved
		if (!frame) circuit.context.suspend();
	}

	onMount(() => () => {
		cancelAnimationFrame(frame);
		audio?.removeEventListener('pause', stopped);
		pause();
		leave(pause);
		circuit?.context.close();
	});
</script>

<div class="amp" style:margin-inline={MARGIN} bind:clientWidth={w} bind:clientHeight={h}>
	<BarSketch {w} {h} />
	<PlayKey {on} label="Play “{song.title}” by {song.artist}" onclick={toggle} bind:element={key}>
		<span class="caption">{on ? 'pause' : 'play'}</span>
		<span class="try">
			<UnderNote
				words="press play"
				arrow={TO_KEY}
				tip={10}
				x={42}
				w={120}
				below={under(key)}
				after={2000}
			/>
		</span>
	</PlayKey>

	<div class="meters">
		<VuMeter side={0} bind:needle={needles[0]} />
		<VuMeter side={1} bind:needle={needles[1]} />
	</div>

	<ul aria-label="What it plays">
		{#each LAMPS as name, i (name)}
			<li style:--i={i}><span class="lamp"></span><span class="name">{name}</span></li>
		{/each}
		<li class="off" bind:this={silence} style:--i={LAMPS.length}>
			<span class="lamp"></span><span class="name">Silence</span><span class="visually-hidden"
				>: never on</span
			>
			<UnderNote
				words="not even between two songs"
				arrow={TO_LAMP}
				tip={239}
				w={247}
				below={under(silence)}
			/>
		</li>
	</ul>

	<div class="volume">
		<Knob bind:value={volume} />
		<span class="caption">volume</span>
	</div>

	<span class="foot left" aria-hidden="true"></span>
	<span class="foot right" aria-hidden="true"></span>
</div>

<style>
	/* Written in the notes' italic serif, as the soundbar of the VibeReel page is */
	.amp {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.1rem;
		padding: 0.75rem 1.1rem 0.7rem 0.9rem;
		color: var(--vr-ink);
		font-family: var(--font-secondary);
		font-style: italic;
	}

	.caption {
		display: block;
		margin-top: 0.1rem;
		text-align: center;
		font-size: 0.74rem;
		line-height: 1;
		letter-spacing: 0.02em;
	}

	/* Over the drawing, which comes first */
	.meters,
	ul,
	.volume {
		position: relative;
	}

	.meters {
		flex: 1 1 21rem;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
		max-width: 23rem;
	}

	/* Four columns of two lamps, each with its name */
	ul {
		list-style: none;
		display: grid;
		grid-template-rows: auto auto;
		grid-auto-flow: column;
		gap: 0.55rem 1rem;
		margin: 0;
		padding: 0;
		font-size: 0.84rem;
		line-height: 1.15;
		letter-spacing: 0.01em;
		white-space: nowrap;
	}

	li {
		display: flex;
		align-items: center;
		gap: 0.4em;
	}

	.lamp {
		flex: none;
		width: 0.5em;
		height: 0.5em;
		border: 1px solid var(--vr-ink);
		border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
		background: var(--vr-light);
		box-shadow: 0 0 0.5em 0.05em color-mix(in srgb, var(--vr-light) 45%, transparent);
	}

	/* Boxes for the words to be written into */
	.name {
		display: inline-block;
	}

	li:nth-child(odd) .name {
		rotate: -2deg;
	}

	li:nth-child(3n) .name {
		rotate: 1.5deg;
		translate: 0 1px;
	}

	/* The note hangs from SILENCE */
	li.off {
		position: relative;
		color: color-mix(in srgb, var(--vr-ink) 34%, transparent);
	}

	.off .lamp {
		border-color: currentColor;
		background: none;
		box-shadow: none;
	}

	.volume {
		flex: none;
		width: 5.1rem;
	}

	.volume .caption {
		margin-top: -0.35rem;
	}

	/* Room for the meters */
	@container (max-width: 800px) {
		.amp {
			column-gap: 0.8rem;
		}

		ul {
			column-gap: 0.7rem;
			font-size: 0.8rem;
		}
	}

	/* A narrow set: the lamps in one row under the rest. The key is then no longer at the
	   amplifier's foot, where its note points from, and that goes.

	   What draws itself is taken away with visibility, never with display: none. Chrome (159)
	   styles a page once before its window has a width, where every narrow layout applies, and
	   the animations in what was not displayed there stay at their first frame for good. */
	@container (max-width: 720px) {
		.amp {
			flex-wrap: wrap;
			gap: 0.7rem 1rem;
		}

		.meters {
			flex: 1 1 0;
			max-width: 25rem;
		}

		ul {
			order: 1;
			flex: 1 0 100%;
			grid-template-rows: auto;
			justify-content: space-between;
			gap: 0.5rem;
			padding: 0 0.6rem 0 0.3rem;
		}

		.try {
			visibility: hidden;
		}
	}

	/* A phone: the meters across it (still over the drawing, which their order would otherwise
	   put them under), and the key beside the lamps, as many as there is room for */
	@media (max-width: 500px) {
		.amp {
			--key: 3.5rem;
			gap: 0.55rem 0.9rem;
			padding: 0.7rem 0.8rem 0.6rem 0.7rem;
		}

		.meters {
			z-index: 1;
			order: -1;
			flex: 1 0 100%;
			gap: 0.5rem;
		}

		ul {
			order: 0;
			flex: 1;
			grid-template-rows: auto auto;
			gap: 0.5rem 0.45rem;
			padding: 0;
			font-size: clamp(0.72rem, 3.5cqw, 0.92rem);
		}

		.volume {
			position: absolute;
			visibility: hidden;
		}
	}

	@container (max-width: 330px) {
		.amp {
			--key: 3.1rem;
			column-gap: 0.6rem;
		}

		ul {
			column-gap: 0.3rem;
		}
	}

	@container (max-width: 290px) {
		li:nth-child(5),
		li:nth-child(6) {
			display: none;
		}
	}

	/* Two rubber feet, under the outline */
	.foot {
		position: absolute;
		z-index: -1;
		top: calc(100% - 2px);
		width: 2.1rem;
		height: 0.4rem;
		border: 1px solid var(--vr-ink);
		border-radius: 0 0 0.3rem 0.25rem;
		background: color-mix(in srgb, var(--vr-ink) 82%, transparent);
	}

	.foot.left {
		left: 7%;
	}

	.foot.right {
		right: 7%;
	}
</style>
