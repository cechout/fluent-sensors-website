<script lang="ts">
	// the community section: the developer behind the app in his own words, then four equal tiles for
	// sponsoring and the ways to help; a review or code from someone who knows the field counts most, so
	// that tile carries the color of the section
	// where the numbers from github go is a design variant: the one that fits each tile, beside the
	// developer, or in a sentence of his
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

	const Ways = [
		{
			id: 'translate',
			title: 'Help translate',
			text: 'Bring the app to more people in their own language, on Crowdin.',
			href: 'https://crowdin.com/project/fluent-sensors',
			label: 'Crowdin',
			icon: IconTranslate
		},
		{
			id: 'code',
			title: 'Review the code',
			text: 'Read the code, suggest a better way or open a pull request. C#, WinUI 3 and the Win32 API.',
			href: ContributingUrl,
			label: 'Contributing guide',
			icon: IconCode
		},
		{
			id: 'feedback',
			title: 'Share feedback',
			text: 'Report a bug or suggest an idea on GitHub.',
			href: `${AppRepositoryUrl}/issues/new/choose`,
			label: 'Open an issue',
			icon: IconFeedback
		}
	] as const;

	let layout = $derived(variants.communityLayout);

	const count = (value: number) => value.toLocaleString('en-US');

	// the number that belongs to each tile, for the layout that puts one in every tile
	let fitting = $derived(
		facts
			? {
					sponsor: { value: '1', label: 'developer, in his free time' },
					translate: { value: `${AppLanguages.length}`, label: 'languages' },
					code: { value: count(facts.commits), label: 'commits so far' },
					feedback:
						facts.closedIssues === null
							? null
							: { value: count(facts.closedIssues), label: 'issues closed' }
				}
			: null
	);

	// the four that stand beside the developer
	let beside = $derived(
		facts
			? [
					{ value: count(facts.stars), label: 'stars on GitHub' },
					{ value: count(facts.downloads), label: 'downloads on GitHub' },
					{ value: `${facts.releases}`, label: 'releases so far' },
					{ value: `${AppLanguages.length}`, label: 'languages' }
				]
			: []
	);

	let since = $derived(
		facts
			? new Date(facts.since).toLocaleDateString('en-US', {
					month: 'long',
					year: 'numeric',
					timeZone: 'UTC'
				})
			: ''
	);
</script>

<section class="community" id="community" aria-labelledby="community-title">
	<div class="inner">
		<SectionHeader tag="Community" title="Built in the open." id="community-title">
			Fluent Sensors is free and open source. Bug reports, translations and code from the
			people who use it make every version better.
		</SectionHeader>

		<!--  the one who builds it, in his own words  -->
		<article class="maker" class:with-numbers={layout === 'beside' && beside.length}>
			<img class="face" src={MakerPicture} width="72" height="72" alt="" />
			<div class="maker-text">
				<strong>Hi, I am Daniel.</strong>
				<span class="sub">
					A student from Germany, building Fluent Sensors on my own, in my free time.
				</span>
				<p>
					I am not a professional developer, and that is where help counts most. If you
					work with C#, WinUI 3 or the Win32 API, a review of the code, a better way to do
					something or a pull request would move the app further than anything else. I am
					grateful for every one.
				</p>
				{#if layout === 'sentence' && facts}
					<p>
						Since {since} that has been <span class="figure">{facts.releases}</span>
						releases and <span class="figure">{count(facts.commits)}</span> commits, in
						<span class="figure">{AppLanguages.length}</span> languages, with
						<span class="figure">{count(facts.downloads)}</span> downloads and
						<span class="figure">{count(facts.stars)}</span> stars on GitHub.
					</p>
				{/if}
				<div class="maker-links">
					<LinkButton href="/docs/">Developer documentation</LinkButton>
					<LinkButton href={ContributingUrl}>Contributing guide</LinkButton>
					<LinkButton href={ProfileUrl}>My GitHub profile</LinkButton>
				</div>
			</div>
			{#if layout === 'beside' && beside.length}
				<dl class="maker-numbers">
					{#each beside as number (number.label)}
						<div>
							<dt>{number.label}</dt>
							<dd>{number.value}</dd>
						</div>
					{/each}
				</dl>
			{/if}
		</article>

		<div class="four-tiles">
			<article class="tile">
				{#if layout === 'fitting' && fitting}
					<div class="number">
						<span class="value">{fitting.sponsor.value}</span>
						<span>{fitting.sponsor.label}</span>
					</div>
				{:else}
					<span class="heart"><IconHeart /></span>
				{/if}
				<strong>Sponsor</strong>
				<span>Sponsorships keep new versions coming and the app free for everyone.</span>
				<div class="go"><LinkButton href={SponsorUrl}>GitHub Sponsors</LinkButton></div>
			</article>
			{#each Ways as way (way.id)}
				{@const Icon = way.icon}
				{@const number = layout === 'fitting' ? fitting?.[way.id] : null}
				<article class="tile">
					{#if way.id === 'code'}
						<TileGlow hue="var(--fds-accent-default)" />
					{/if}
					{#if number}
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
	</div>
</section>

<style>
	.inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	/* === the developer === */

	.maker {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: start;
		gap: 20px;
		margin-bottom: 12px;
		padding: 24px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	/* the numbers take the room right of the text */
	.with-numbers {
		grid-template-columns: auto 1fr auto;
	}

	.face {
		border-radius: 50%;
	}

	.maker-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.maker strong {
		font-size: var(--title-card);
		line-height: var(--title-card-line);
	}

	.sub {
		color: var(--fds-text-tertiary);
	}

	.maker p {
		max-width: 72ch;
		margin: 10px 0 0;
		color: var(--fds-text-secondary);
		line-height: var(--text-card-line);
	}

	/* a number inside his sentence, a step darker than the words around it */
	.figure {
		color: var(--fds-text-primary);
		font-weight: 600;
	}

	.maker-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 28px;
		margin-top: 12px;
	}

	/* two by two, set off from the text by a divider, the numbers the way the hero shows them */
	.maker-numbers {
		display: grid;
		grid-template-columns: repeat(2, auto);
		align-self: center;
		gap: 20px 40px;
		margin: 0;
		padding-left: 40px;
		border-left: 1px solid var(--fds-divider-stroke-default);
	}

	.maker-numbers div {
		display: flex;
		flex-direction: column-reverse;
	}

	.maker-numbers dd {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.maker-numbers dt {
		color: var(--fds-text-secondary);
	}

	/* === the four tiles === */

	.four-tiles {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
	}

	/* a tile is no button; the link inside it is the only thing to click
	   isolated, so the glow of the code tile lies over its background and under its text */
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
		font-size: var(--title-card);
		line-height: var(--title-card-line);
	}

	.tile > span:not(.heart, .way-icon) {
		flex: 1;
		color: var(--fds-text-secondary);
		line-height: var(--text-card-line);
	}

	.go {
		margin-top: 12px;
	}

	@media (max-width: 900px) {
		.four-tiles {
			grid-template-columns: repeat(2, 1fr);
		}

		/* the numbers move under the text */
		.with-numbers {
			grid-template-columns: auto 1fr;
		}

		.maker-numbers {
			grid-column: 2;
			justify-content: start;
			padding: 20px 0 0;
			border-top: 1px solid var(--fds-divider-stroke-default);
			border-left: none;
		}
	}

	@media (max-width: 600px) {
		.inner {
			padding: 64px 16px 0;
		}

		.maker,
		.with-numbers {
			grid-template-columns: 1fr;
		}

		.maker-numbers {
			grid-column: auto;
		}

		.four-tiles {
			grid-template-columns: 1fr;
		}
	}
</style>
