<script lang="ts">
	// top of the start page: name, pitch and the store button over a soft glow, the app on a desktop below
	import { Button } from 'fluent-svelte';
	import IconArrow from '~icons/fluent/arrow-right-16-regular';
	import IconStar from '~icons/fluent/star-20-filled';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import appIcon from '#lib/assets/icon.png';
	import HeroBackdrop from '#lib/components/HeroBackdrop.svelte';
	import HeroStage from '#lib/components/HeroStage.svelte';
	import { AppRepositoryUrl, StoreUrl, type LatestRelease } from '#lib/releases.ts';
	import { compactCount, type RepositoryFacts } from '#lib/repository.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		release: LatestRelease | null;
		facts: RepositoryFacts | null;
	}

	let { release, facts }: Props = $props();
</script>

<section class="hero">
	<HeroBackdrop variant={variants.heroBackground} />

	<!--  name and pitch  -->
	<div class="intro">
		{#if variants.heroFacts === 'announce' && release}
			<a class="announce" href={release.url} target="_blank" rel="noopener">
				<span class="badge">New</span>
				Whats new in {release.version}
				<IconArrow />
			</a>
		{/if}
		<img class="icon" src={appIcon} alt="" width="72" height="72" />
		<h1>Fluent Sensors</h1>
		<p class="pitch">Every sensor of your PC, in a native Windows 11 app.</p>
		<p class="lead">
			Temperatures, loads, clocks and power of CPU, GPU, memory, storage and more, in a sensor
			list, live graphs, desktop widgets and your taskbar. Free and open source.
		</p>

		<!--  download buttons  -->
		<!--  (store first; the github builds come with the notes on pawnio further down)  -->
		<div class="actions">
			<Button variant="accent" href={StoreUrl} target="_blank" rel="noopener">
				<IconStore />Get it from Microsoft Store
			</Button>
			<Button href="#download">Installer and portable</Button>
		</div>
		<!--  facts: the version, or numbers from github in pills or one line  -->
		{#if variants.heroFacts === 'pills'}
			<ul class="pills">
				{#if release}
					<li>
						<a href={release.url} target="_blank" rel="noopener">
							<b>{release.version}</b><span>Latest version</span>
						</a>
					</li>
				{/if}
				{#if facts}
					<li>
						<a href="{AppRepositoryUrl}/releases" target="_blank" rel="noopener">
							<b>{compactCount(facts.downloads)}</b><span>Downloads on GitHub</span>
						</a>
					</li>
					<li>
						<a href="{AppRepositoryUrl}/stargazers" target="_blank" rel="noopener">
							<b>{compactCount(facts.stars)}</b><span>GitHub stars</span>
						</a>
					</li>
				{/if}
				<li><span class="plain">Free and open source</span></li>
			</ul>
		{:else if variants.heroFacts === 'announce'}
			{#if facts}
				<p class="fact-line">
					<IconStar />
					{facts.stars} stars on GitHub · {facts.downloads.toLocaleString('en-US')} downloads
					·
					{facts.releases} releases · MIT license
				</p>
			{/if}
		{:else if release}
			<p class="version">Version {release.version}</p>
		{/if}
	</div>

	<!--  the app on a desktop  -->
	<div class="stage">
		<HeroStage />
	</div>
</section>

<style>
	/* reaches up under the translucent navigation bar, so the glow starts at the top of the page */
	.hero {
		position: relative;
		margin-top: calc(var(--navbar-height) * -1);
		padding: calc(var(--navbar-height) + 64px) 24px 0;
	}

	/* --- intro --- */

	.intro {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.icon {
		margin-bottom: 16px;
	}

	h1 {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-display-font-size);
		font-weight: 600;
		line-height: 1.1;
	}

	.pitch {
		margin: 12px 0 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		line-height: 28px;
	}

	.lead {
		max-width: 560px;
		margin: 12px 0 0;
		color: var(--fds-text-secondary);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
		margin-top: 24px;
	}

	.actions :global(svg) {
		width: 16px;
		height: 16px;
		margin-right: 8px;
	}

	.version {
		margin: 8px 0 0;
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
	}

	/* --- facts --- */

	/* a number and its label in one pill, the number on a stronger fill */
	.pills {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	}

	.pills a,
	.pills .plain {
		display: flex;
		overflow: hidden;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: 999px;
		background: var(--fds-card-background-default);
		color: var(--fds-text-secondary);
		text-decoration: none;
	}

	.pills a:hover {
		border-color: var(--fds-control-stroke-default);
		background: var(--fds-card-background-secondary);
	}

	.pills b {
		padding: 4px 10px 4px 14px;
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-text-primary);
		font-weight: 600;
	}

	.pills span {
		padding: 4px 14px 4px 10px;
	}

	.pills .plain {
		padding: 4px 14px;
	}

	.announce {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 24px;
		padding: 4px 12px 4px 4px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: 999px;
		background: var(--fds-card-background-default);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.announce:hover {
		background: var(--fds-card-background-secondary);
	}

	.badge {
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--fds-accent-default);
		color: var(--fds-text-on-accent-primary);
		font-size: var(--fds-caption-font-size);
		font-weight: 600;
	}

	.announce :global(svg) {
		width: 16px;
		height: 16px;
		color: var(--fds-text-secondary);
	}

	/* plain text with the star inline, so a narrow screen wraps it like a sentence */
	.fact-line {
		margin: 16px 0 0;
		color: var(--fds-text-secondary);
	}

	.fact-line :global(svg) {
		width: 16px;
		height: 16px;
		margin-right: 4px;
		vertical-align: -3px;
		color: #e7ac2a; /* electrical yellow of the app palette */
	}

	/* --- stage --- */

	/* wider than the text, like the app window it shows */
	.stage {
		position: relative;
		max-width: 1240px;
		margin: 56px auto 0;
	}

	@media (max-width: 600px) {
		.hero {
			padding: calc(var(--navbar-height) + 40px) 16px 0;
		}

		h1 {
			font-size: var(--fds-title-large-font-size);
		}

		.stage {
			margin-top: 40px;
		}
	}
</style>
