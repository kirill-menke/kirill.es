<script>
	import { onMount } from 'svelte';
	import ProjectPage from '#lib/components/project-page/ProjectPage.svelte';
	import Hero from '#lib/components/project-page/Hero.svelte';
	import Section from '#lib/components/project-page/Section.svelte';
	import Reel from '#lib/components/project-page/Reel.svelte';
	import Morph from '#lib/components/project-page/Morph.svelte';
	import ArchDiagram from '#lib/components/project-page/ArchDiagram.svelte';
	import Timeline from '#lib/components/project-page/Timeline.svelte';
	import Amp from './Amp.svelte';
	import Seam from './Seam.svelte';
	import LinerNotes from './LinerNotes.svelte';
	import LiveTv from './LiveTv.svelte';
	import CardSketch from './card/CardSketch.svelte';
	import Tooth from './card/Tooth.svelte';
	import { rest, wake } from './card/chime.js';
	import { screens } from './card/screens.js';
	import { app, devices, shots, TV_APP } from './devices.js';
	import { landscape, portrait } from './arch/data.js';
	import { img, song } from './media.js';
	import { relay } from './relay.js';
	import { end, take, leave } from './sole.js';

	const TV = [img('tv-home'), img('tv-albums'), img('tv-player')];
	const BLURB =
		'A Jellyfin music player for the TV, the iPhone and the PC. Your own library plays in full quality and without a gap between songs, and what isn’t in it streams.';
	const FEATURES = [
		{
			name: 'No gap between songs',
			line: [
				'spin-api joins an album into one stream,',
				'cut to the sample,',
				'so it runs on as it was recorded.'
			]
		},
		{
			name: 'Songs you don’t own',
			line: [
				'What isn’t in the library streams in full',
				'from YouTube Music, 0.4\u00a0s after the tap.'
			]
		},
		{
			name: 'One queue for all devices',
			line: ['Start on the phone, go on at the TV,', 'at the same second.']
		}
	];

	// The timeline's stages from a tap to the first sound. No-break spaces keep a number with its
	// unit where a line ends.
	const songStages = [
		{
			title: 'One search',
			text: 'artist, title and length find the song on YouTube Music',
			time: '0\u00a0s',
			note: 'you tap a song that isn’t yours'
		},
		{
			title: 'Its address',
			text: 'spin-api asks for the file’s address and starts to fetch it, as Opus',
			note: 'done before you ask for what is on the screen'
		},
		{
			title: 'A list of pieces',
			text: 'an HLS list over the file while it is still coming, packed anew for the browser',
			note: 'the sound itself stays as it came'
		},
		{
			title: 'The player',
			text: 'the first piece plays, and the next two songs in the queue are made ready',
			time: '~0.4\u00a0s',
			note: 'to the first sound, 0.01\u00a0s once it is ready'
		}
	];

	let card = $state();
	let tooth = $state();

	// The two live apps: what plays in one goes on in the other, and whichever sounds is the one
	// thing on the page that does. The TV's is fetched once something plays, or for who asks for
	// the TV.
	const between = relay();
	let tvWanted = $state(false);
	let tvUp = $state(false);
	function sounds(on, pause) {
		if (on) {
			tvWanted = true;
			take(pause);
		} else leave(pause);
	}
	function shows(key, live) {
		if (key === 'tv') tvWanted = true;
		between.show(key, live);
	}

	// Any press lets the card sound from then on: a finger's swipe is none for a browser
	function pressed() {
		wake();
		between.press();
	}

	onMount(() => () => {
		rest();
		end();
	});
	let playing = $state(false);
	const SONG = {
		src: song('directionless-ep-5'),
		title: 'Mell’s Parade',
		artist: 'Broke For Free'
	};
</script>

{#snippet still({ src, alt })}
	<img {src} {alt} width="1280" height="720" loading="lazy" decoding="async" />
{/snippet}

<svelte:window onclick={pressed} />

<svelte:head>
	<title>VibeAmp · Kirill's Garden</title>
	<meta
		name="description"
		content="VibeAmp: a Jellyfin music player for LG webOS TVs, the iPhone and the PC. It plays the original files, albums without a gap between songs, streams what isn't in the library and takes the queue along from device to device."
	/>
</svelte:head>

<ProjectPage tone="green" end="Thanks for listening.">
	<Hero
		title="VibeAmp"
		blurb={BLURB}
		shots={TV}
		alt="VibeAmp on the TV: home screen with the albums heard last"
		hold={playing ? img('tv-player') : null}
		link={{ href: '/projects/vibe-reel', words: 'The other half, VibeReel' }}
		features={FEATURES}
	>
		{#snippet below()}<Amp song={SONG} bind:on={playing} />{/snippet}
	</Hero>

	<Section
		id="tv"
		heading="There before the key is up"
		lede="What it has shown once stays on the TV, so a page stands 25 to 60 milliseconds after the key."
	>
		<!-- The TV app's four main screens on the card of a music box, which plays as it is pulled -->
		<div class="card">
			<Reel
				{screens}
				label="The TV app’s screens on a music box’s card"
				note="pull the card, it plays"
				noteTouch="tap, then pull: it plays"
				print={['VIBEAMP', 'BWV 846']}
				ending="da capo&nbsp;..."
				onmove={(left) => card?.move(left)}
				onpull={wake}
			>
				{#snippet drawing(count, size)}<CardSketch
						{count}
						{size}
						onring={() => tooth?.pluck()}
						bind:this={card}
					/>{/snippet}
				{#snippet over()}<Tooth bind:this={tooth} />{/snippet}
			</Reel>
		</div>
	</Section>

	<Section
		id="phone"
		heading="One queue, three screens"
		lede="Start on the phone, go on at the TV, at the same second."
	>
		<Morph
			{devices}
			{app}
			poster={shots.phone}
			address="vibeamp"
			wide
			onsound={sounds}
			onready={(win) => between.up('phone', win.__vibeamp)}
			onshow={shows}
		>
			{#snippet tv(shown)}
				<LiveTv
					src={TV_APP}
					still={shots.tv}
					{shown}
					wanted={tvWanted}
					bind:ready={tvUp}
					onsound={sounds}
					onready={(win) => between.up('tv', win.__vibeamp)}
				/>
			{/snippet}
			{#snippet web()}{@render still(shots.web)}{/snippet}
			{#snippet hint(shown)}
				<p class="remote" class:on={shown === 'tv' && tvUp}>
					click it, then the arrow keys are its remote
				</p>
			{/snippet}
		</Morph>
	</Section>

	<Section
		id="architecture"
		heading="Jellyfin plus one service"
		lede="Jellyfin has the files. spin-api does the rest, and the TV app still plays without it."
	>
		<ArchDiagram
			{landscape}
			{portrait}
			title="VibeAmp architecture"
			desc="The TV app plays original files from Jellyfin on the NAS and sends Atmos and Dolby Digital Plus to the soundbar as a bitstream. The iPhone PWA and the PC app, one build, reach Jellyfin and spin-api through nginx at one address. The optional spin-api joins albums into one stream with ffmpeg, streams songs that are not in the library, passes the queue from device to device, asks Lidarr for new albums and a language model for playlists in words. On the internet it reaches YouTube Music, MusicBrainz, ListenBrainz, the charts of Deezer and Apple, podcast feeds and Web Push."
		/>

		<h3 id="gapless">No silence between songs</h3>
		<p>
			A player that opens a new file for every song is silent in between: 0.1 seconds in
			Chrome, half a second on a locked iPhone, over a second on the TV.
			<span class="nowrap">spin-api</span> sends an album as <strong>one stream</strong>, cut
			to the sample, so that the beat comes when it should. The live apps above have no server
			to do that, and you can hear it.
		</p>
		<Seam
			songs={['“Oblivions”', '“Astro Nemesis”']}
			credit="from “Espers” by Lately Kind of Yeah"
		/>

		<h3 id="streaming">A song you don’t own, in 0.4 s</h3>
		<p>
			What isn’t in the library streams in full from YouTube Music. In the queue, in playlists
			and among the favourites it stands between your own songs like any other.
		</p>
		<Timeline stages={songStages} />
	</Section>

	<Section
		id="credits"
		heading="Liner notes"
		lede="The music on this page may be shared, thanks to the people who made it."
	>
		<LinerNotes />
	</Section>
</ProjectPage>

<style>
	/* Room over the pictures for the card's ruled lines */
	.card {
		--strip-over: 7rem;
	}

	/* Under the live TV, in the hand of the page's other notes; a finger has no arrow keys */
	.remote {
		margin: 0.9rem 0 0;
		text-align: center;
		font: italic 1.1rem/1.2 var(--font-secondary);
		color: var(--vr-gold-ink);
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 300ms,
			visibility 0s 300ms;
	}

	.remote.on {
		opacity: 1;
		visibility: visible;
		transition-delay: 900ms, 0s;
	}

	@media (pointer: coarse) {
		.remote {
			display: none;
		}
	}

	/* A name written with a hyphen is not broken at it where a line ends */
	.nowrap {
		white-space: nowrap;
	}
</style>
