<script lang="ts">
	// the community section: the numbers from github, the developer behind the app and four equal tiles
	// for sponsoring and the ways to help with it
	// where the numbers go and how the section says that one student builds the app are design variants
	import { Button, InfoBar } from 'fluent-svelte';
	import IconCode from '~icons/fluent/code-24-regular';
	import IconHeart from '~icons/fluent/heart-24-filled';
	import IconFeedback from '~icons/fluent/person-feedback-24-regular';
	import IconTranslate from '~icons/fluent/translate-24-regular';
	import LinkButton from '#lib/components/LinkButton.svelte';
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
	const ProfileUrl = 'https://github.com/cechout';
	const ContributingUrl = `${AppRepositoryUrl}/blob/main/.github/CONTRIBUTING.md`;

	// served by this site, see routes/pictures
	const MakerPicture = '/pictures/maker.png';

	// the heart color of the section, for the glow in the sponsor tile
	const SponsorHue = '#d13654';

	// each way carries the number that belongs to it, for the layout that puts one in every tile
	const Ways = [
		{
			id: 'translate',
			title: 'Help translate',
			text: 'Bring the app to more people in their own language, on Crowdin.',
			href: 'https://crowdin.com/project/fluent-sensors',
			label: 'Crowdin',
			icon: IconTranslate,
			fact: 'languages'
		},
		{
			id: 'code',
			title: 'Contribute code',
			text: 'Build the app from source and open a pull request.',
			href: ContributingUrl,
			label: 'Contributing guide',
			icon: IconCode,
			fact: 'commits'
		},
		{
			id: 'feedback',
			title: 'Share feedback',
			text: 'Report a bug or suggest an idea on GitHub.',
			href: `${AppRepositoryUrl}/issues/new/choose`,
			label: 'Open an issue',
			icon: IconFeedback,
			fact: 'downloads'
		}
	] as const;

	let layout = $derived(variants.communityLayout);
	let maker = $derived(variants.makerNote);

	// the long label carries a number standing on its own, the short one fits in a chip
	let numbers = $derived(
		facts
			? {
					stars: {
						value: facts.stars.toLocaleString('en-US'),
						label: 'stars on GitHub',
						short: 'stars'
					},
					downloads: {
						value: facts.downloads.toLocaleString('en-US'),
						label: 'downloads on GitHub',
						short: 'downloads'
					},
					releases: {
						value: `${facts.releases}`,
						label: 'releases so far',
						short: 'releases'
					},
					commits: {
						value: facts.commits.toLocaleString('en-US'),
						label: 'commits so far',
						short: 'commits'
					},
					languages: {
						value: `${AppLanguages.length}`,
						label: 'languages',
						short: 'languages'
					}
				}
			: null
	);

	// the four that stand together; the tiles pick the one that fits them instead
	let row = $derived(
		numbers ? [numbers.stars, numbers.downloads, numbers.releases, numbers.languages] : []
	);
</script>

<section class="community" id="community" aria-labelledby="community-title">
	<div class="inner">
		<SectionHeader tag="Community" title="Built in the open." id="community-title">
			Fluent Sensors is free and open source. Bug reports, translations and code from the
			people who use it make every version better.
		</SectionHeader>

		{#if row.length && layout === 'chips'}
			<!--  the numbers as four chips, right under the lead  -->
			<div class="chips">
				{#each row as number (number.label)}
					<span class="pill">{number.value} {number.short}</span>
				{/each}
			</div>
		{/if}

		{#if row.length && layout === 'card'}
			<dl class="stats as-card">
				{#each row as number (number.label)}
					<div>
						<dt>{number.label}</dt>
						<dd>{number.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}

		{#if maker === 'card'}
			<!--  the one who builds it, in his own words  -->
			<article class="maker">
				<img class="maker-face" src={MakerPicture} width="72" height="72" alt="" />
				<div class="maker-text">
					<strong>Hi, I am Daniel.</strong>
					<span class="sub">
						A student from Germany, building Fluent Sensors on my own, in my free time.
					</span>
					<p>
						So far this is a one-person project, and I am no professional developer. If
						you know WinUI 3, C# or hardware monitoring well, a review, a fix or a
						better idea from you makes a real difference, and I am grateful for every
						one of them.
					</p>
					<div class="maker-links">
						<LinkButton href={ContributingUrl}>Contributing guide</LinkButton>
						<LinkButton href={ProfileUrl}>My GitHub profile</LinkButton>
					</div>
				</div>
			</article>
		{:else if maker === 'infobar'}
			<div class="maker-bar">
				<InfoBar
					severity="information"
					closable={false}
					title="One developer, help welcome"
					message="Fluent Sensors is built by one student in Germany, in his free time. If you know WinUI 3, C# or hardware monitoring, your help makes a real difference."
				>
					<Button slot="action" href={ContributingUrl} target="_blank" rel="noopener">
						Contributing guide
					</Button>
				</InfoBar>
			</div>
		{/if}

		<div class="four-tiles">
			<article class="tile">
				<TileGlow hue={SponsorHue} />
				{#if maker === 'tile'}
					<!--  his face, with the heart as a badge on its corner  -->
					<span class="face" class:large={layout === 'woven'}>
						<img src={MakerPicture} alt="" />
						<span class="badge"><IconHeart /></span>
					</span>
					<strong>Sponsor</strong>
					<span>
						One student in Germany builds Fluent Sensors in his free time. A
						sponsorship, or a hand with the code, keeps it going.
					</span>
				{:else}
					{#if layout === 'woven' && numbers}
						<div class="number">
							<span class="value">{numbers.stars.value}</span>
							<span>{numbers.stars.label}</span>
						</div>
					{:else}
						<span class="heart"><IconHeart /></span>
					{/if}
					<strong>Sponsor</strong>
					<span>
						A hobby project of one developer. Sponsorships keep new versions coming.
					</span>
				{/if}
				<div class="go"><LinkButton href={SponsorUrl}>GitHub Sponsors</LinkButton></div>
			</article>
			{#each Ways as way (way.id)}
				{@const Icon = way.icon}
				{@const number = numbers?.[way.fact]}
				<article class="tile">
					{#if layout === 'woven' && number}
						<div class="number">
							<span class="value">{number.value}</span>
							<span>{number.label}</span>
						</div>
					{:else}
						<span class="way-icon"><Icon /></span>
					{/if}
					<strong>{way.title}</strong>
					<span>{way.text}</span>
					<div class="go"><LinkButton href={way.href}>{way.label}</LinkButton></div>
				</article>
			{/each}
		</div>

		{#if row.length && layout === 'band'}
			<!--  the numbers as a quiet band under the tiles, two hairlines instead of a card  -->
			<dl class="stats as-band">
				{#each row as number (number.label)}
					<div>
						<dt>{number.label}</dt>
						<dd>{number.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</div>
</section>

<style>
	.inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	/* === the numbers === */

	/* four of them side by side; the card is the shape files uses, the band is a quiet line under the
	   tiles instead of a block above them */
	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		margin: 0;
	}

	.stats div {
		display: flex;
		flex-direction: column-reverse;
		align-items: center;
		padding: 20px 12px;
	}

	.stats dd {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.stats dt {
		color: var(--fds-text-secondary);
	}

	.as-card {
		margin-bottom: 12px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.as-card div + div {
		border-left: 1px solid var(--fds-divider-stroke-default);
	}

	.as-band {
		margin-top: 24px;
		border-top: 1px solid var(--fds-divider-stroke-default);
		border-bottom: 1px solid var(--fds-divider-stroke-default);
	}

	/* the same pill the section tags and the hero facts use */
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
		margin-bottom: 12px;
	}

	/* === the developer === */

	.maker {
		display: flex;
		align-items: flex-start;
		gap: 20px;
		margin-bottom: 12px;
		padding: 24px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.maker-face {
		flex: none;
		border-radius: 50%;
	}

	.maker-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.maker strong {
		font-size: var(--fds-body-large-font-size);
		line-height: 24px;
	}

	.sub {
		color: var(--fds-text-tertiary);
	}

	.maker p {
		max-width: 72ch;
		margin: 10px 0 0;
		color: var(--fds-text-secondary);
	}

	.maker-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 28px;
		margin-top: 12px;
	}

	.maker-bar {
		margin-bottom: 12px;
	}

	/* === the four tiles === */

	.four-tiles {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
	}

	/* a tile is no button; the link inside it is the only thing to click
	   isolated, so the glow of the sponsor tile lies over its background and under its text */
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

	/* his face in the sponsor tile, as tall as what the other three tiles carry on top, so the four
	   titles stay on one line */
	.face {
		position: relative;
		flex: none;
		width: 40px;
		height: 40px;
		margin-bottom: 12px;
	}

	.face.large {
		width: 56px;
		height: 56px;
	}

	.face img {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 50%;
	}

	.badge {
		--heart: light-dark(#d13654, #ff8fa3);

		position: absolute;
		right: -4px;
		bottom: -4px;
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: light-dark(#fff, #2c2c2c);
		color: var(--heart);
	}

	.badge :global(svg) {
		width: 13px;
		height: 13px;
	}

	/* the number of this one tile, where the icon sits in the other layouts */
	.number {
		display: flex;
		flex: none;
		flex-direction: column;
		margin-bottom: 12px;
	}

	.value {
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.number span:not(.value) {
		color: var(--fds-text-secondary);
	}

	.tile strong {
		font-size: var(--fds-body-large-font-size);
		line-height: 24px;
	}

	.tile > span:not(.heart, .way-icon, .face) {
		flex: 1;
		color: var(--fds-text-secondary);
	}

	.go {
		margin-top: 12px;
	}

	@media (max-width: 900px) {
		.stats,
		.four-tiles {
			grid-template-columns: repeat(2, 1fr);
		}

		.as-card div:nth-child(3) {
			border-left: none;
		}
	}

	@media (max-width: 600px) {
		.inner {
			padding: 64px 16px 0;
		}

		.maker {
			flex-direction: column;
		}

		.stats {
			grid-template-columns: 1fr;
		}

		.as-card div + div {
			border-top: 1px solid var(--fds-divider-stroke-default);
			border-left: none;
		}

		.four-tiles {
			grid-template-columns: 1fr;
		}
	}
</style>
