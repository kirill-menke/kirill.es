<script>
	/*
	 * Whose music, readings, photos and words the page's demo has (credits.json, which vibe-amp's
	 * demo/library.mjs writes with the library itself), set like the small print on the back of a
	 * record sleeve: running text in columns, each title a link to where it comes from, with the
	 * number of its licence, which are listed and linked at the end.
	 */
	import credits from './credits.json';

	const PARTS = [
		{ what: 'album', name: 'Music' },
		{ what: 'show', name: 'Podcasts' },
		{ what: 'photo', name: 'Photos' },
		{ what: 'text', name: 'Words' }
	];
	const byName = new Intl.Collator('en').compare;
	const licences = [...new Map(credits.map((c) => [c.license, c.licenseUrl]))].toSorted(
		([a], [b]) => byName(a, b)
	);
	const number = (license) => licences.findIndex(([name]) => name === license) + 1;
	// Each part's people in the order of their names, each with what is theirs
	const parts = PARTS.map(({ what, name }) => {
		const by = new Map();
		for (const credit of credits.filter((c) => c.what === what))
			by.set(credit.artist, [...(by.get(credit.artist) ?? []), credit]);
		return { name, people: [...by].toSorted(([a], [b]) => byName(a, b)) };
	}).filter((part) => part.people.length);
	// "Photo of …", "About …": the part's name says so already
	const short = (title) => title.replace(/^(Photo of|About) /, '');
</script>

<div class="notes">
	{#each parts as { name, people } (name)}
		<p>
			<strong>{name}</strong>
			{#each people as [artist, works], i (artist)}
				{#if i}<span class="dot"
					></span>{/if}{artist}{#each works as { title, license, source } (title)},
					<a href={source}><cite>{short(title)}</cite></a><sup>{number(license)}</sup
					>{/each}
			{/each}
		</p>
	{/each}
	<p>
		<strong>Licences</strong>
		{#each licences as [name, url], i (name)}
			{#if i}<span class="dot"></span>{/if}<span class="licence"
				><sup>{i + 1}</sup><a href={url}>{name}</a></span
			>
		{/each}
	</p>
	<p>
		<strong>Changes</strong> A few songs of each album, converted to AAC. The two songs that meet
		above are cut to their last and first seconds. The card plays the opening of Bach’s prelude in
		C, BWV 846.
	</p>
</div>

<style>
	.notes {
		columns: 19rem 3;
		column-gap: 2.5rem;
		font-family: var(--font-secondary);
	}

	.notes p {
		margin: 0 0 0.9rem;
		max-width: none;
		font-size: 0.95rem;
		line-height: 1.55;
	}

	strong {
		margin-right: 0.35em;
		font-family: var(--font-primary);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	a {
		color: var(--color-font-dark);
		text-decoration: none;
	}

	a:hover {
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	/* Without room of its own, so that the lines stay as far apart as they are */
	sup {
		margin-left: 0.12em;
		font-size: 0.68em;
		line-height: 0;
		color: var(--vr-gold);
	}

	.licence {
		white-space: nowrap;
	}

	.licence sup {
		margin: 0 0.2em 0 0;
	}

	/* Between two of them, and never at the start of a line */
	.dot::before {
		content: '\00a0· ';
		color: var(--vr-edge);
	}
</style>
