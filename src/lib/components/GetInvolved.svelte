<script lang="ts">
	// the community section: sponsoring and the ways to help with the app, in one of the design variants
	// (two cards, numbers and four tiles, a sponsor banner over three tiles, or a band of its own)
	import { Button } from 'fluent-svelte';
	import IconArrow from '~icons/fluent/arrow-right-20-regular';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';
	import IconCode from '~icons/fluent/code-20-regular';
	import IconCommunity from '~icons/fluent/people-community-24-regular';
	import IconFeedback from '~icons/fluent/person-feedback-20-regular';
	import IconHeart from '~icons/fluent/heart-24-filled';
	import IconTranslate from '~icons/fluent/translate-20-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import { AppLanguages } from '#lib/languages.ts';
	import { AppRepositoryUrl } from '#lib/releases.ts';
	import type { RepositoryFacts } from '#lib/repository.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		facts: RepositoryFacts | null;
	}

	let { facts }: Props = $props();

	const SponsorUrl = 'https://github.com/sponsors/cechout';
	const CloneCommand = `git clone ${AppRepositoryUrl}.git`;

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

{#snippet header()}
	<SectionHeader
		tag="Community"
		title="Built in the open."
		id="community-title"
		icon={IconCommunity}
	>
		Fluent Sensors is free and open source. Bug reports, translations and code from the people
		who use it make every version better.
	</SectionHeader>
{/snippet}

{#snippet heart()}
	<span class="heart"><IconHeart /></span>
{/snippet}

{#snippet sponsorButton()}
	<Button variant="accent" href={SponsorUrl} target="_blank" rel="noopener">
		Sponsor on GitHub
	</Button>
{/snippet}

<section class="community {variants.community}" id="community" aria-labelledby="community-title">
	<div class="inner">
		{#if variants.community === 'cards'}
			<!--  two cards: sponsor, and the ways to help as rows  -->
			{@render header()}
			<div class="two-cards">
				<article class="card sponsor">
					{@render heart()}
					<h3>Sponsor Fluent Sensors</h3>
					<p>
						Fluent Sensors is a hobby project of one developer. A sponsorship on GitHub
						helps keep new versions coming.
					</p>
					{@render sponsorButton()}
				</article>

				<article class="card">
					<h3>Get involved</h3>
					<ul class="ways">
						{#each Ways as way (way.id)}
							{@const Icon = way.icon}
							<li>
								<a class="way" href={way.href} target="_blank" rel="noopener">
									<span class="way-icon"><Icon /></span>
									<span class="way-text">
										<strong>{way.title}</strong>
										<span>{way.text}</span>
									</span>
									<span class="chevron"><IconChevron /></span>
								</a>
							</li>
						{/each}
					</ul>
				</article>
			</div>
		{:else if variants.community === 'facts'}
			<!--  numbers from github, then four equal tiles  -->
			{@render header()}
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
					{@render heart()}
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
		{:else if variants.community === 'bento'}
			<!--  a sponsor banner across, then three tiles with a small picture each  -->
			{@render header()}
			<article class="banner">
				{@render heart()}
				<div class="banner-text">
					<h3>Sponsor Fluent Sensors</h3>
					<p>
						A hobby project of one developer, free for everyone. A sponsorship on GitHub
						helps keep new versions coming.
					</p>
				</div>
				{@render sponsorButton()}
			</article>
			<div class="three-tiles">
				{#each Ways as way (way.id)}
					{@const Icon = way.icon}
					<a class="card tile-link" href={way.href} target="_blank" rel="noopener">
						<span class="tile-title"><Icon /><strong>{way.title}</strong></span>
						<span class="tile-text">{way.text}</span>

						{#if way.id === 'translate'}
							<ul class="chips">
								{#each AppLanguages as language (language)}
									<li>{language}</li>
								{/each}
								<li class="yours">+ yours?</li>
							</ul>
						{:else if way.id === 'code'}
							<code class="terminal">
								<span class="prompt">&gt;</span>
								{CloneCommand}
							</code>
						{:else}
							<span class="issue">
								<span class="issue-row">
									<span class="dot bug"></span>Bug report<IconChevron />
								</span>
								<span class="issue-row">
									<span class="dot idea"></span>Feature request<IconChevron />
								</span>
							</span>
						{/if}
					</a>
				{/each}
			</div>
		{:else}
			<!--  a band of its own: text and sponsor on the left, the ways as a list on the right  -->
			<div class="band-grid">
				<div class="band-intro">
					<span class="band-tag">Community</span>
					<h2 id="community-title">Built in the open.</h2>
					<p>
						Fluent Sensors is free and open source, and a hobby project of one
						developer. Bug reports, translations and code from the people who use it
						make every version better.
					</p>
					<div class="band-sponsor">
						{@render sponsorButton()}
						{#if facts}
							<span class="band-stars">
								{facts.stars} people starred it on GitHub
							</span>
						{/if}
					</div>
				</div>

				<ul class="band-list">
					{#each Ways as way (way.id)}
						{@const Icon = way.icon}
						<li>
							<a href={way.href} target="_blank" rel="noopener">
								<span class="way-icon"><Icon /></span>
								<span class="way-text">
									<strong>{way.title}</strong>
									<span>{way.text}</span>
								</span>
								<IconArrow />
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</section>

<style>
	.inner {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 24px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	h3 {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		font-weight: 600;
		line-height: 28px;
	}

	a {
		color: inherit;
		text-decoration: none;
	}

	/* --- shared pieces --- */

	.heart {
		--heart: light-dark(#d13654, #ff8fa3);

		display: grid;
		flex: none;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: color-mix(in srgb, var(--heart) 14%, transparent);
		color: var(--heart);
	}

	.heart :global(svg) {
		width: 24px;
		height: 24px;
	}

	.way-icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-accent-text-primary);
	}

	.way-icon :global(svg) {
		width: 20px;
		height: 20px;
	}

	.way-text {
		display: flex;
		flex: 1;
		flex-direction: column;
	}

	.way-text span {
		color: var(--fds-text-secondary);
	}

	/* an accent wash from the top left corner, so sponsoring stands apart */
	.sponsor,
	.banner,
	.sponsor-tile {
		border-color: color-mix(in srgb, var(--fds-accent-default) 45%, transparent);
		background:
			linear-gradient(
				135deg,
				color-mix(in srgb, var(--fds-accent-default) 10%, transparent),
				transparent 60%
			),
			var(--fds-card-background-default);
	}

	/* === cards === */

	.two-cards {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 12px;
	}

	.sponsor .heart {
		margin-bottom: 16px;
	}

	.sponsor p {
		flex: 1;
		max-width: 360px;
		margin: 4px 0 20px;
		color: var(--fds-text-secondary);
	}

	.ways {
		display: flex;
		flex-direction: column;
		gap: 4px;
		align-self: stretch;
		margin: 12px -12px -12px;
		padding: 0;
		list-style: none;
	}

	.way {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 12px;
		border-radius: var(--fds-control-corner-radius);
	}

	.way:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.chevron {
		display: grid;
		color: var(--fds-text-secondary);
	}

	.chevron :global(svg) {
		width: 16px;
		height: 16px;
	}

	/* === facts === */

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

	.four-tiles {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
	}

	.tile {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.tile:hover,
	.tile-link:hover {
		background: var(--fds-card-background-secondary);
	}

	.tile .heart,
	.tile .way-icon {
		margin-bottom: 12px;
	}

	/* the same size as the icons of the other tiles, so the titles line up */
	.tile .heart {
		width: 40px;
		height: 40px;
	}

	.tile .heart :global(svg) {
		width: 20px;
		height: 20px;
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

	/* === bento === */

	.banner {
		display: flex;
		align-items: center;
		gap: 20px;
		margin-bottom: 12px;
		padding: 24px 28px;
		border: 1px solid;
		border-radius: var(--fds-overlay-corner-radius);
	}

	.banner-text {
		flex: 1;
	}

	.banner p {
		margin: 4px 0 0;
		color: var(--fds-text-secondary);
	}

	/* minmax keeps the git command from widening its column; it scrolls inside the terminal instead */
	.three-tiles {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}

	.tile-link {
		gap: 4px;
	}

	.tile-title {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: var(--fds-body-large-font-size);
		line-height: 24px;
	}

	.tile-title :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-accent-text-primary);
	}

	.tile-text {
		margin-bottom: 16px;
		color: var(--fds-text-secondary);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: auto 0 0;
		padding: 0;
		list-style: none;
	}

	.chips li {
		padding: 2px 10px;
		border: 1px solid var(--fds-control-stroke-default);
		border-radius: 999px;
		background: var(--fds-control-fill-default);
		font-size: var(--fds-caption-font-size);
	}

	.chips .yours {
		border-style: dashed;
		background: none;
		color: var(--fds-accent-text-primary);
	}

	.terminal {
		display: block;
		align-self: stretch;
		margin-top: auto;
		padding: 12px 14px;
		overflow-x: auto;
		border-radius: var(--fds-control-corner-radius);
		background: light-dark(#1f1f1f, #0c0c0c);
		color: #e5e5e5;
		font-family: 'Cascadia Mono', Consolas, monospace;
		font-size: var(--fds-caption-font-size);
		white-space: nowrap;
	}

	.prompt {
		color: #6ccb5f;
	}

	.issue {
		display: flex;
		flex-direction: column;
		align-self: stretch;
		margin-top: auto;
		overflow: hidden;
		border: 1px solid var(--fds-control-stroke-default);
		border-radius: var(--fds-control-corner-radius);
	}

	.issue-row {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		background: var(--fds-control-fill-default);
		font-size: var(--fds-caption-font-size);
	}

	.issue-row + .issue-row {
		border-top: 1px solid var(--fds-divider-stroke-default);
	}

	.issue-row :global(svg) {
		width: 14px;
		height: 14px;
		margin-left: auto;
		color: var(--fds-text-secondary);
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.dot.bug {
		background: #ec785b;
	}

	.dot.idea {
		background: #4fce74;
	}

	/* === band === */

	/* a full-width layer of its own between the sections, like a settings page in windows */
	.band {
		margin-top: 96px;
		border-block: 1px solid var(--fds-card-stroke-default);
		background:
			radial-gradient(
				60% 80% at 0% 0%,
				color-mix(in srgb, var(--fds-accent-default) 8%, transparent),
				transparent
			),
			var(--fds-layer-background-default);
	}

	.band .inner {
		padding-block: 72px;
	}

	.band-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: center;
		gap: 48px;
	}

	.band-tag {
		color: var(--fds-accent-text-primary);
		font-weight: 600;
	}

	.band-intro h2 {
		margin: 4px 0 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-large-font-size);
		font-weight: 600;
		line-height: 52px; /* title large ramp of winui */
	}

	.band-intro p {
		margin: 12px 0 24px;
		color: var(--fds-text-secondary);
		font-size: var(--fds-body-large-font-size);
		line-height: 26px;
	}

	.band-sponsor {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
	}

	.band-stars {
		color: var(--fds-text-secondary);
	}

	.band-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.band-list li + li {
		border-top: 1px solid var(--fds-divider-stroke-default);
	}

	.band-list a {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 18px 12px;
		border-radius: var(--fds-control-corner-radius);
	}

	.band-list a:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.band-list a > :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-text-secondary);
	}

	.band-list strong {
		font-size: var(--fds-body-large-font-size);
		line-height: 24px;
	}

	@media (max-width: 900px) {
		.two-cards,
		.three-tiles,
		.band-grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.four-tiles,
		.numbers {
			grid-template-columns: repeat(2, 1fr);
		}

		.numbers div:nth-child(3) {
			border-left: none;
		}

		.numbers div:nth-child(n + 3) {
			border-top: 1px solid var(--fds-divider-stroke-default);
		}
	}

	@media (max-width: 600px) {
		.inner {
			padding: 64px 16px 0;
		}

		.band {
			margin-top: 64px;
		}

		.band .inner {
			padding-block: 48px;
		}

		.band-intro h2 {
			font-size: var(--fds-title-font-size);
			line-height: 36px;
		}

		.card {
			padding: 20px;
		}

		.banner {
			flex-direction: column;
			align-items: flex-start;
		}

		.four-tiles {
			grid-template-columns: 1fr;
		}
	}
</style>
