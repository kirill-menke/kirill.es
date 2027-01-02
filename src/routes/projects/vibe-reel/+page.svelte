<script>
	import ProjectPage from '#lib/components/project-page/ProjectPage.svelte';
	import Hero from '#lib/components/project-page/Hero.svelte';
	import Section from '#lib/components/project-page/Section.svelte';
	import Reel from '#lib/components/project-page/Reel.svelte';
	import Morph from '#lib/components/project-page/Morph.svelte';
	import ArchDiagram from '#lib/components/project-page/ArchDiagram.svelte';
	import Timeline from '#lib/components/project-page/Timeline.svelte';
	import Soundbar from './Soundbar.svelte';
	import FilmSketch from './film/FilmSketch.svelte';
	import WebClient from './engine/WebClient.svelte';
	import DownloadBar from './DownloadBar.svelte';
	import { screens } from './film/screens.js';
	import { app, devices, shots } from './engine/devices.js';
	import { landscape, portrait } from './arch/data.js';
	import { REPO, img } from './media.js';

	const TV = [img('tv-home'), img('tv-detail'), img('tv-player')];
	const BLURB =
		'A Jellyfin client for the TV, the iPhone and the browser, with an optional backend for Sonarr and Radarr. On LG webOS TVs it plays the original file, untouched.';
	// What sets it apart, each in a line from the section that tells more. A line is given in
	// its phrases: on a phone it breaks between them (Features).
	const FEATURES = [
		{
			name: 'Play while downloading',
			line: [
				'reel-api has qBittorrent fetch a title in order,',
				'first and last pieces first,',
				'so it plays right away.'
			]
		},
		{
			name: 'In-app YouTube trailers',
			line: [
				'Up to 4K and in the original language,',
				'straight from YouTube into its own player.'
			]
		},
		{
			name: 'One backend for all devices',
			line: ['The TV, the iPhone and the browser', 'share one engine and one reel-api.']
		}
	];

	// The trailer timeline's stages. No-break spaces keep a number with its unit, and the RFC
	// with its number, where a line ends.
	const trailerStages = [
		{
			title: 'YouTube DASH',
			text: 'best video up to 2160p (AV1 > VP9 > H.264) and the original-language audio, fetched in parallel',
			time: '0\u00a0s',
			note: 'you press play, and both streams set off'
		},
		{
			title: 'yt-dlp → ffmpeg',
			text: 'copied into fMP4 segments on the NAS, never re-encoded',
			note: 'a straight copy, so nothing is lost'
		},
		{
			title: 'Event playlist',
			text: 'a growing HLS playlist with an RFC\u00a06381 codec string the TV accepts',
			note: 'the TV starts long before it ends'
		},
		{
			title: 'MSE on the TV',
			text: '45\u00a0s buffered ahead, 15\u00a0s behind; gaps under 1\u00a0s are jumped',
			time: '~4–5\u00a0s',
			note: 'to the first frame, under 1\u00a0s once cached'
		}
	];
</script>

<svelte:head>
	<title>VibeReel · Kirill's Garden</title>
	<meta
		name="description"
		content="VibeReel: a Jellyfin client for LG webOS TVs, the iPhone and the browser. On the TV it plays the original file through the TV's own media pipeline, with HDR, Dolby Vision and Atmos passthrough."
	/>
</svelte:head>

<ProjectPage tone="sepia" end="Thanks for watching.">
	<Hero
		title="VibeReel"
		blurb={BLURB}
		shots={TV}
		alt="VibeReel on the TV: home screen with Continue Watching"
		link={{ href: REPO, words: 'Source on GitHub' }}
		features={FEATURES}
	>
		{#snippet below()}<Soundbar />{/snippet}
	</Hero>

	<Section
		id="tv"
		heading="Feels native, runs on web tech"
		lede="Made for the couch: quick, smooth, and driven entirely by the arrow keys on the TV remote."
	>
		<!-- The TV app's four main screens on a strip of 35 mm film -->
		<Reel
			{screens}
			label="The TV app’s screens on a film strip"
			note="pull the film sideways"
			print={['VIBEREEL', '2160p']}
			ending="More to come&nbsp;..."
		>
			{#snippet drawing(count, size)}<FilmSketch {count} {size} />{/snippet}
		</Reel>
	</Section>

	<Section
		id="phone"
		heading="One engine, three screens"
		lede="Playback, track choice and the download feed are shared by every app."
	>
		<Morph {devices} {app} poster={shots.demo} address="vibereel">
			{#snippet tv()}
				<img
					src={shots.tv.src}
					alt={shots.tv.alt}
					width="1280"
					height="720"
					loading="lazy"
					decoding="async"
				/>
			{/snippet}
			{#snippet web()}<WebClient />{/snippet}
		</Morph>
	</Section>

	<Section
		id="architecture"
		heading="Small core, optional extras"
		lede="The TV app and Jellyfin are all you need. A rooted TV only adds features."
	>
		<ArchDiagram
			{landscape}
			{portrait}
			title="VibeReel architecture"
			desc="The TV app Direct Plays files from Jellyfin on the NAS and sends audio to the soundbar as a bitstream. An optional root companion service on the TV switches picture modes. The optional reel-api on the NAS sits in front of Sonarr and Radarr, which search through Prowlarr, and of qBittorrent, which it has download in order. The iPhone PWA and the web client reach Jellyfin and reel-api."
		/>

		<h3 id="downloads">Watch while it downloads</h3>
		<p>
			Sonarr and Radarr grab a title long before Jellyfin knows about it.
			<span class="nowrap">reel-api</span> has qBittorrent fetch it
			<strong>in order, first and last pieces first</strong>, and serves the growing file, so
			it plays right away.
		</p>
		<DownloadBar />

		<h3 id="trailers">YouTube trailers, own player</h3>
		<p>
			Up to 4K and in the original language, straight from YouTube. The NAS repackages each
			trailer and the TV feeds it to Media Source Extensions.
		</p>
		<Timeline stages={trailerStages} />
	</Section>
</ProjectPage>

<style>
	/* A name written with a hyphen is not broken at it where a line ends */
	.nowrap {
		white-space: nowrap;
	}
</style>
