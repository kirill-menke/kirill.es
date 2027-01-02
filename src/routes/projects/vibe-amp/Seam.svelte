<script>
	/*
	 * The joint between two songs, to look at and to hear: the end of one and the start of the
	 * next, a build-up and the beat it leads to, as a player plays them that opens a file for each
	 * song, and as one stream. Drawn in pencil on the sketchbook's sheet; in the first the silence
	 * is measured out for each of the three apps, and what is heard is the longest. Each has its
	 * key. What was played is gone over in green. `songs` are the two's names, `credit` whose they
	 * are.
	 *
	 * Both are the same sound (scripts/seam.mjs), played by the sample with the silence put in or
	 * not, so the difference is the one that is drawn. It is loaded with the first press.
	 */
	import { onMount, untrack } from 'svelte';
	import PlayKey from './PlayKey.svelte';
	import { SEAM } from './media.js';
	import { AFTER, BEFORE } from './seam/data.js';
	import { measure, strokes } from './seam/wave.js';
	import { take, leave } from './sole.js';

	let { songs, credit } = $props();

	// How long an app is silent while it opens a new file, in seconds: measured with its player,
	// the iPhone's in the simulator
	const SILENCES = [
		{ name: 'PC', long: 0.12 },
		{ name: 'iPhone', long: 0.46 },
		{ name: 'TV', long: 1.1 }
	];
	const LONGEST = SILENCES.at(-1).long;
	const LANES = [
		{ key: 'files', name: 'a file for each song', silence: LONGEST },
		{ key: 'stream', name: 'one stream', silence: 0 }
	];
	const HEIGHT = 92;

	// As wide as the drawing is laid out: a wide page's until it is measured
	let width = $state(1040);
	// A phone has room for the seconds round the joint only
	const narrow = $derived(width < 560);
	const before = $derived(narrow ? 2.4 : BEFORE);
	const total = $derived(narrow ? 6.4 : 12);
	const px = $derived(width / total);
	const joint = $derived(before * px);

	const drawn = $derived(
		LANES.map(({ silence }, i) => {
			const one = { x: 0, from: BEFORE - before, to: BEFORE, px, height: HEIGHT };
			const next = {
				x: joint + silence * px,
				from: BEFORE,
				to: BEFORE + Math.min(AFTER, total - before - silence),
				px,
				height: HEIGHT
			};
			return strokes(one, 31 + i) + strokes(next, 47 + i);
		})
	);
	// The silences measured out one under another, each with its words where they fit: after the
	// first, over the others. A phone has room for the longest only.
	const ROWS = [14, 48, 79];
	const silences = $derived(
		SILENCES.map(({ name, long }, i) => {
			const end = joint + long * px;
			const y = ROWS[i];
			return {
				name,
				words: narrow ? `${long} s` : `${name}, ${long} s`,
				d: measure(joint, end, y, 61 + i),
				...(i === 0 ? { x: end + 6, y: y + 4 } : { x: joint + 5, y: y - 7 })
			};
		}).slice(narrow ? -1 : 0)
	);

	// The lane that plays, if one does
	let playing = $state(null);
	const waves = $state([]);

	let context;
	let sound;
	let sources = [];
	let frame = 0;

	function stop() {
		cancelAnimationFrame(frame);
		for (const source of sources) source.stop();
		sources = [];
		playing = null;
		leave(stop);
		context?.suspend();
	}

	// A phone that is turned gets other seconds drawn than those that play
	$effect(() => {
		void narrow;
		untrack(() => playing !== null && stop());
	});

	async function toggle(i) {
		const same = playing === i;
		stop();
		if (same) return;
		playing = i;
		take(stop);
		// Inside the press, or the browser doesn't let it sound. Without anything to sound on it
		// refuses.
		context ??= new AudioContext();
		const awake = context.resume();
		try {
			sound ??= await fetch(SEAM)
				.then((answer) => answer.arrayBuffer())
				.then((file) => context.decodeAudioData(file));
			await awake;
		} catch {
			if (playing === i) stop();
			return;
		}
		if (playing === i && !sources.length) start(i);
	}

	function start(i) {
		const { silence } = LANES[i];
		const at = context.currentTime + 0.06;
		const end = at + total;
		// In and out softly, as it is cut out of the middle of both
		const gain = new GainNode(context, { gain: 0 });
		gain.gain.setValueAtTime(0, at);
		gain.gain.linearRampToValueAtTime(0.55, at + 0.25);
		gain.gain.setValueAtTime(0.55, end - 0.6);
		gain.gain.linearRampToValueAtTime(0, end);
		gain.connect(context.destination);
		const play = (when, from, long) => {
			const source = new AudioBufferSourceNode(context, { buffer: sound });
			source.connect(gain);
			source.start(when, from, long);
			sources.push(source);
		};
		if (silence) {
			play(at, BEFORE - before, before);
			play(at + before + silence, BEFORE, total - before - silence);
		} else play(at, BEFORE - before, total);

		const wave = waves[i];
		const tick = () => {
			const now = context.currentTime - at;
			if (now >= total) return stop();
			wave.style.setProperty('--at', `${(Math.max(0, now) * px).toFixed(1)}px`);
			frame = requestAnimationFrame(tick);
		};
		tick();
	}

	onMount(() => () => {
		stop();
		context?.close();
	});
</script>

<figure class="seam vr-panel">
	{#each LANES as lane, i (lane.key)}
		<div class="lane">
			<div class="what">
				<PlayKey
					on={playing === i}
					label="Hear the joint as {lane.name}"
					onclick={() => toggle(i)}
				/>
				<span class="name">{lane.name}</span>
			</div>
			{#if i === 0}
				<div class="songs" style:--joint="{joint}px" style:--gap="{LONGEST * px}px">
					<span>{songs[0]}</span><span>{songs[1]}</span>
				</div>
			{/if}
			<div
				class="wave"
				class:on={playing === i}
				bind:this={waves[i]}
				bind:clientWidth={null, (w) => (width = w || width)}
			>
				<svg
					viewBox="0 0 {width} {HEIGHT}"
					preserveAspectRatio="none"
					aria-hidden="true"
					focusable="false"
				>
					<path d={drawn[i]} />
					<path class="played" d={drawn[i]} />
					{#if i === 0}
						{#each silences as { name, words, d, x, y } (name)}
							<path class="measure" {d} />
							<text {x} {y}>{words}</text>
						{/each}
					{:else}
						<path
							class="measure"
							d="M{joint - 0.5} -5L{joint + 0.4} 9M{joint - 0.3} {HEIGHT - 9}L{joint +
								0.5} {HEIGHT + 5}"
						/>
						<text x={joint} y={HEIGHT + 20} text-anchor="middle">0 s</text>
					{/if}
				</svg>
			</div>
		</div>
	{/each}
	<figcaption>{credit}</figcaption>
</figure>

<style>
	/* On the sketchbook's sheet, as the architecture diagram is, in the panel's frame */
	.seam {
		--color-background-tile: var(--vr-paper);
		--panel-color: var(--vr-paper);
		--panel-image: var(--vr-paper-grain);
		container: seam / inline-size;
		display: grid;
		gap: 1.9rem;
		margin-top: 1.5rem;
		font-family: var(--font-secondary);
		font-style: italic;
		color: var(--vr-pencil-soft);
	}

	/* A phone first: a lane's key and name over it. What is in a lane never widens it, or it
	   would be measured too wide. */
	.lane {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.3rem 1.5rem;
	}

	.what {
		--key: 2.9rem;
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin-left: -0.3rem;
		color: var(--vr-pencil-ink);
	}

	.name {
		font-size: 1.15rem;
		line-height: 1.15;
	}

	/* The songs' names end and begin where they do */
	.songs {
		display: grid;
		grid-template-columns: var(--joint) auto;
		column-gap: var(--gap);
		font-size: 1rem;
		line-height: 1.2;
		white-space: nowrap;
	}

	.songs span:first-child {
		text-align: right;
	}

	.wave {
		--at: 0px;
		position: relative;
		height: 92px;
	}

	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke: var(--vr-pencil);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.played {
		stroke: var(--vr-light);
		stroke-width: 2;
		opacity: 0;
		transition: opacity 300ms;
		clip-path: inset(-4px calc(100% - var(--at)) -4px -4px);
	}

	.on .played {
		opacity: 1;
		transition: none;
	}

	/* Where it is */
	.wave::after {
		content: '';
		position: absolute;
		inset: -0.3rem auto -0.3rem 0;
		width: 1.5px;
		background: var(--vr-pencil-ink);
		translate: var(--at) 0;
		opacity: 0;
	}

	.wave.on::after {
		opacity: 1;
	}

	.measure {
		stroke: var(--vr-gold-ink);
		stroke-width: 1;
	}

	text {
		font-size: 0.86rem;
		fill: var(--vr-gold-ink);
		stroke: none;
	}

	/* Under the second lane's "0 s", beside it where there is room */
	figcaption {
		margin-top: -0.3rem;
		text-align: right;
		font-size: 0.86rem;
		line-height: 1.2;
		color: var(--vr-pencil-faint);
	}

	@container seam (min-width: 44rem) {
		.lane {
			grid-template-columns: 9.5rem minmax(0, 1fr);
		}

		.what {
			align-self: center;
		}

		figcaption {
			margin-top: -1.55rem;
		}

		.songs,
		.wave {
			grid-column: 2;
		}

		.songs ~ .wave {
			grid-row: 2;
		}

		.what:has(~ .songs) {
			grid-row: 2;
		}
	}
</style>
