<script>
	import BarSketch from '#lib/components/sketch/BarSketch.svelte';
	import VuMeter from '#lib/components/sketch/VuMeter.svelte';
	import TileHeader from './TileHeader.svelte';

	let { item: project, linkSection = false } = $props();

	const { value, unit, caption } = $derived(project.fact);
</script>

<!-- Wide 2:1 tile, the other way round from VibeReel's (ProjectGlowTile): the project's fact in big
     serif type on the left, and the VibeAmp page's sketched amplifier turned in from the right,
     cut off by the edge, its two meters lit and casting their mint onto the tile -->
<div role="presentation" class="tile">
	<a class="tile-link" href={project.link} aria-label="Open the {project.name} project page"></a>

	<div class="tile-header">
		<TileHeader
			section="Projects"
			name={project.name}
			{linkSection}
			href={project.link}
			label="View project"
			duplicate
		/>
	</div>

	<h2 class="fact">
		<span class="value">{value}<small>{` ${unit}`}</small></span>
		<span class="caption">{caption}</span>
	</h2>

	<div class="stage" aria-hidden="true">
		<div class="glow"></div>
		<div class="amp">
			<BarSketch w={440} h={196} still />
			<div class="meters">
				<VuMeter side={0} still />
				<VuMeter side={1} still />
			</div>
			<ul>
				{#each project.lamps as name (name)}
					<li>{name}</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<style>
	.tile {
		aspect-ratio: 2;
		overflow: hidden;
		container-type: size;
	}

	.stage {
		position: absolute;
		inset: 0;
	}

	/* The amplifier and its glow share one place, turned to face the fact */
	.amp,
	.glow {
		position: absolute;
		right: -5cqw;
		top: max(14cqw, 3.4rem);
		width: 60cqw;
		aspect-ratio: 440 / 196;
		transform: perspective(90cqw) rotateY(-16deg) rotateX(3deg);
		transform-origin: left center;
		transition: transform 0.4s var(--ease-cubic-out);
	}

	/* The VibeAmp page's ink, cream and mint, and its sizes in a hundredth of the amplifier */
	.amp {
		--vr-ink: #101010;
		--vr-cream: #f8f8f6;
		--vr-wash: #dcf3e4;
		--vr-light: #3fd98a;
		container-type: inline-size;
	}

	.meters {
		position: absolute;
		inset: 7cqw 6cqw auto 4cqw;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2cqw;
	}

	/* On air: the needles rest where a song has them, each a little differently */
	.meters :global(.needle) {
		--k: 0.56;
	}

	.meters :global(svg:last-child .needle) {
		--k: 0.49;
	}

	ul {
		position: absolute;
		inset: auto 7cqw 2.6cqw 5cqw;
		display: flex;
		justify-content: space-between;
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--vr-ink);
		font: italic 3.5cqw/1.2 var(--font-secondary);
	}

	li::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-right: 0.4em;
		border: 1px solid;
		border-radius: 50%;
		background: var(--vr-light);
	}

	.glow {
		border-radius: 8cqw;
		background: var(--vr-light, #3fd98a);
		filter: blur(4cqw);
		opacity: 0.3;
		transition:
			transform 0.4s var(--ease-cubic-out),
			opacity 0.4s ease;
	}

	/* On hover the amplifier turns flat and comes fully into the tile, and its needles play;
	   scaled towards its left edge, so it keeps clear of the fact */
	.tile:hover .amp,
	.tile:hover .glow {
		transform: perspective(90cqw) rotateY(0deg) rotateX(0deg) translateX(-2.5cqw) scale(0.9);
	}

	.tile:hover .glow {
		opacity: 0.45;
	}

	@media (prefers-reduced-motion: no-preference) {
		.tile:hover .meters :global(.needle) {
			animation: play 2.1s ease-in-out infinite;
		}

		.tile:hover .meters :global(svg:last-child .needle) {
			animation-delay: -0.07s;
			animation-duration: 2.13s;
		}
	}

	/* A bar of four beats, from and back to where a needle rests */
	@keyframes play {
		9% {
			rotate: 21deg;
		}
		20% {
			rotate: -9deg;
		}
		31% {
			rotate: 9deg;
		}
		44% {
			rotate: -15deg;
		}
		57% {
			rotate: 26deg;
		}
		70% {
			rotate: -5deg;
		}
		80% {
			rotate: 13deg;
		}
		92% {
			rotate: -2deg;
		}
	}

	/* Centred in the space under the header */
	.fact {
		position: absolute;
		left: 1.25rem;
		top: 2.6rem;
		bottom: 0.6rem;
		width: 38cqw;
		margin: 0;
		display: flex;
		flex-direction: column;
		justify-content: center;
		font-family: var(--font-secondary);
		font-weight: 400;
		z-index: 1;
	}

	.value {
		font-size: 15cqw;
		line-height: 0.95;
		color: var(--color-font-dark);
		white-space: nowrap;
	}

	.value small {
		font-size: 0.32em;
		color: var(--color-font-light);
	}

	.caption {
		margin-top: 0.5rem;
		font-size: max(0.85rem, 2.5cqw);
		line-height: 1.3;
		color: var(--color-font-light);
		text-wrap: balance;
	}

	@media (max-width: 480px) {
		.fact {
			left: 0.9rem;
			width: 36cqw;
		}

		.value {
			font-size: 13cqw;
		}

		.caption {
			font-size: 0.75rem;
			margin-top: 0.25rem;
		}
	}
</style>
