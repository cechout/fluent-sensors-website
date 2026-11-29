<script lang="ts">
	// the community section: the numbers from github, then four equal tiles for sponsoring and the ways
	// to help with the app
	import IconArrow from '~icons/fluent/arrow-right-20-regular';
	import IconCode from '~icons/fluent/code-24-regular';
	import IconFeedback from '~icons/fluent/person-feedback-24-regular';
	import IconHeart from '~icons/fluent/heart-24-filled';
	import IconTranslate from '~icons/fluent/translate-24-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import TileGlow from '#lib/components/TileGlow.svelte';
	import { AppLanguages } from '#lib/languages.ts';
	import { AppRepositoryUrl } from '#lib/releases.ts';
	import type { RepositoryFacts } from '#lib/repository.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		facts: RepositoryFacts | null;
	}

	let { facts }: Props = $props();

	const SponsorUrl = 'https://github.com/sponsors/cechout';

	// the heart color of the section, for the glow in the sponsor tile
	const SponsorHue = '#d13654';

	const Ways = [
		{
			id: 'translate',
			title: 'Help translate',
			text: 'Bring the app to more people in their own language, on Crowdin.',
			href: 'https://crowdin.com/project/fluent-sensors',
			icon: IconTranslate
		},
		{
			id: 'code',
			title: 'Contribute code',
			text: 'Build the app from source and open a pull request.',
			href: `${AppRepositoryUrl}/blob/main/.github/CONTRIBUTING.md`,
			icon: IconCode
		},
		{
			id: 'feedback',
			title: 'Share feedback',
			text: 'Report a bug or suggest an idea on GitHub.',
			href: `${AppRepositoryUrl}/issues/new/choose`,
			icon: IconFeedback
		}
	];

	let numbers = $derived(
		facts
			? [
					{ value: facts.stars.toLocaleString('en-US'), label: 'stars on GitHub' },
					{
						value: facts.downloads.toLocaleString('en-US'),
						label: 'downloads on GitHub'
					},
					{ value: `${facts.releases}`, label: 'releases so far' },
					{ value: `${AppLanguages.length}`, label: 'languages' }
				]
			: []
	);
</script>

<section class="community" id="community" aria-labelledby="community-title">
	<div class="inner">
		<SectionHeader tag="Community" title="Built in the open." id="community-title">
			Fluent Sensors is free and open source. Bug reports, translations and code from the
			people who use it make every version better.
		</SectionHeader>

		{#if numbers.length}
			<dl class="numbers">
				{#each numbers as number (number.label)}
					<div>
						<dt>{number.label}</dt>
						<dd>{number.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}

		<div class="four-tiles">
			<a class="tile sponsor-tile" href={SponsorUrl} target="_blank" rel="noopener">
				<TileGlow hue={SponsorHue} at={variants.tileGlow} fade={variants.tileGlowFade} />
				<span class="heart"><IconHeart /></span>
				<strong>Sponsor</strong>
				<span>
					A hobby project of one developer. Sponsorships keep new versions coming.
				</span>
				<span class="go">GitHub Sponsors <IconArrow /></span>
			</a>
			{#each Ways as way (way.id)}
				{@const Icon = way.icon}
				<a class="tile" href={way.href} target="_blank" rel="noopener">
					<span class="way-icon"><Icon /></span>
					<strong>{way.title}</strong>
					<span>{way.text}</span>
					<span class="go">Open <IconArrow /></span>
				</a>
			{/each}
		</div>
	</div>
</section>

<style>
	.inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	a {
		color: inherit;
		text-decoration: none;
	}

	/* --- the numbers --- */

	.numbers {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		margin: 0 0 12px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.numbers div {
		display: flex;
		flex-direction: column-reverse;
		align-items: center;
		padding: 20px 12px;
	}

	.numbers div + div {
		border-left: 1px solid var(--fds-divider-stroke-default);
	}

	.numbers dd {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.numbers dt {
		color: var(--fds-text-secondary);
	}

	/* --- the four tiles --- */

	.four-tiles {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
	}

	/* isolated, so the glow of the sponsor tile lies over its background and under its text */
	.tile {
		position: relative;
		display: flex;
		isolation: isolate;
		flex-direction: column;
		gap: 4px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.tile:hover {
		background: var(--fds-card-background-secondary);
	}

	.heart {
		--heart: light-dark(#d13654, #ff8fa3);

		display: grid;
		flex: none;
		place-items: center;
		width: 40px;
		height: 40px;
		margin-bottom: 12px;
		border-radius: 50%;
		background: color-mix(in srgb, var(--heart) 14%, transparent);
		color: var(--heart);
	}

	/* no plate behind these three, so the tiles read like the feature tiles; it keeps the height of
	   the heart beside it, so the four titles sit on one line */
	.way-icon {
		display: grid;
		flex: none;
		place-items: center start;
		height: 40px;
		margin-bottom: 12px;
		color: var(--fds-accent-text-primary);
	}

	.heart :global(svg) {
		width: 20px;
		height: 20px;
	}

	.way-icon :global(svg) {
		width: 24px;
		height: 24px;
	}

	.tile strong {
		font-size: var(--fds-body-large-font-size);
		line-height: 24px;
	}

	.tile > span:not(.go, .heart, .way-icon) {
		flex: 1;
		color: var(--fds-text-secondary);
	}

	.go {
		display: flex;
		align-items: center;
		gap: 4px;
		margin-top: 12px;
		color: var(--fds-accent-text-primary);
		font-weight: 600;
	}

	.go :global(svg) {
		width: 16px;
		height: 16px;
		transition: transform 167ms; /* fast duration of winui */
	}

	.tile:hover .go :global(svg) {
		transform: translateX(3px);
	}

	@media (max-width: 900px) {
		.numbers,
		.four-tiles {
			grid-template-columns: repeat(2, 1fr);
		}

		.numbers div:nth-child(3) {
			border-left: none;
		}
	}

	@media (max-width: 600px) {
		.inner {
			padding: 64px 16px 0;
		}

		.numbers {
			grid-template-columns: 1fr;
		}

		.numbers div + div {
			border-top: 1px solid var(--fds-divider-stroke-default);
			border-left: none;
		}

		.four-tiles {
			grid-template-columns: 1fr;
		}
	}
</style>
