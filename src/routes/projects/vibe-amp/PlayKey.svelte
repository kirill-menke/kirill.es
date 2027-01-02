<script>
	/*
	 * A key to play something with, drawn in ink: a ring round a button that lies in mint while it
	 * plays (`on`), and under the pointer. `label` says what it plays; what is written inside it
	 * (children) stands under the ring. As wide as --key.
	 */
	let { on, label, onclick, element = $bindable(), children } = $props();
</script>

<button class="key" class:on bind:this={element} {onclick} aria-pressed={on} aria-label={label}>
	<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">
		<circle class="lit" cx="28.8" cy="29" r="18.5" />
		<path
			class="ring"
			d="M10.5 27.5C10.8 17 19 9.6 28.6 9.9C38.8 10.2 46.4 18.4 46 28.4C45.6 38.6 37.4 46.3 27.4 46C17.6 45.7 10.2 37.6 10.6 26.4"
		/>
		<path
			class="ring again"
			d="M27 7C15.4 7.2 7 16.6 7.2 28.2C7.4 40 16.8 49.2 28.4 49C40 48.8 49.2 39.6 48.8 27.6C48.4 16.2 39.6 7 29.4 6.8"
		/>
		{#if on}
			<path class="sign" d="M23.2 20.5L23 35.6M33 20.4L33.2 35.5" />
		{:else}
			<path class="sign" d="M23.4 19.8L23.2 36.2L37.2 28.2Z" />
		{/if}
	</svg>
	{@render children?.()}
</button>

<style>
	.key {
		position: relative;
		flex: none;
		width: var(--key, 3.9rem);
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.key:focus-visible {
		outline: 2px solid var(--vr-gold-ink);
		outline-offset: 3px;
		border-radius: 0.5rem;
	}

	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}

	path {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.ring {
		stroke-width: 1.1;
	}

	.again {
		stroke-width: 0.7;
		opacity: 0.55;
	}

	.sign {
		stroke-width: 2;
		fill: currentColor;
	}

	.lit {
		fill: var(--vr-wash);
		opacity: 0.6;
		transition: opacity 200ms;
	}

	.on .lit,
	.key:focus-visible .lit {
		opacity: 1;
	}

	@media (hover: hover) {
		.key:hover .lit {
			opacity: 1;
		}
	}

	.key:active > svg {
		translate: 0 1px;
	}
</style>
