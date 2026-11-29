<script lang="ts">
	// top of the start page: name, pitch and the store button over the glow, the app on a desktop below
	import { Button } from 'fluent-svelte';
	import IconFree from '~icons/fluent/checkmark-circle-20-regular';
	import IconDownloads from '~icons/fluent/arrow-download-20-regular';
	import IconStar from '~icons/fluent/star-20-filled';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import IconVersion from '~icons/fluent/tag-20-regular';
	import appIcon from '#lib/assets/icon.png';
	import HeroBackdrop from '#lib/components/HeroBackdrop.svelte';
	import HeroStage from '#lib/components/HeroStage.svelte';
	import { AppRepositoryUrl, type LatestRelease, StoreUrl } from '#lib/releases.ts';
	import { compactCount, type RepositoryFacts } from '#lib/repository.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		release: LatestRelease | null;
		facts: RepositoryFacts | null;
	}

	let { release, facts }: Props = $props();

	// the same four facts in every variant, so only their shape differs
	let factList = $derived(
		[
			release && {
				icon: IconVersion,
				value: release.version,
				label: 'Latest version',
				href: release.url
			},
			facts && {
				icon: IconDownloads,
				value: compactCount(facts.downloads),
				label: 'Downloads on GitHub',
				href: `${AppRepositoryUrl}/releases`
			},
			facts && {
				icon: IconStar,
				value: compactCount(facts.stars),
				label: 'Stars on GitHub',
				href: `${AppRepositoryUrl}/stargazers`
			},
			{ icon: IconFree, value: 'MIT', label: 'Free and open source', href: null }
		].filter((fact) => fact !== null)
	);
</script>

<section class="hero">
	<HeroBackdrop variant={variants.heroBackground} />

	<!--  name and pitch  -->
	<div class="intro">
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

		<!--  the numbers from github, in one of the design variants  -->
		{#if variants.heroFacts === 'pills'}
			<!--  a pill per fact, the number on a stronger fill  -->
			<ul class="facts pills">
				{#each factList as fact (fact.label)}
					<li>
						{#if fact.href}
							<a
								class="pill pill-action"
								href={fact.href}
								target="_blank"
								rel="noopener"
							>
								<b>{fact.value}</b><span>{fact.label}</span>
							</a>
						{:else}
							<span class="pill"><b>{fact.value}</b><span>{fact.label}</span></span>
						{/if}
					</li>
				{/each}
			</ul>
		{:else if variants.heroFacts === 'strip'}
			<!--  all four in one bar with dividers, like a winui command bar  -->
			<ul class="facts strip">
				{#each factList as fact (fact.label)}
					{@const Icon = fact.icon}
					<li>
						{#if fact.href}
							<a href={fact.href} target="_blank" rel="noopener">
								<Icon /><b>{fact.value}</b>{fact.label}
							</a>
						{:else}
							<span><Icon /><b>{fact.value}</b>{fact.label}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<!--  large numbers on the page itself, no container around them  -->
			<dl class="facts stats">
				{#each factList as fact (fact.label)}
					<div>
						<dd>
							{#if fact.href}
								<a href={fact.href} target="_blank" rel="noopener">{fact.value}</a>
							{:else}
								{fact.value}
							{/if}
						</dd>
						<dt>{fact.label}</dt>
					</div>
				{/each}
			</dl>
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

	/* --- facts --- */

	.facts {
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	}

	.facts a {
		color: inherit;
		text-decoration: none;
	}

	/* === pills === */

	/* the pill carries the border; the two halves split its padding between them */
	.pills {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
	}

	.pills .pill {
		overflow: hidden;
		padding: 0;
		color: var(--fds-text-secondary);
	}

	.pills b {
		padding: 4px 10px 6px 14px;
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-text-primary);
		font-weight: 600;
	}

	.pills .pill > span {
		padding: 4px 14px 6px 10px;
	}

	/* === strip === */

	/* one bar for all of them, hairlines between; it wraps to two lines on a narrow screen */
	.strip {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		border: 1px solid;
		border-color: var(--fds-control-border-default);
		border-radius: 999px;
		background-color: var(--fds-control-fill-default);
		background-clip: padding-box;
		color: var(--fds-text-secondary);
	}

	.strip li + li {
		border-left: 1px solid var(--fds-divider-stroke-default);
	}

	.strip a,
	.strip span {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 16px 8px;
	}

	.strip a:hover {
		color: var(--fds-text-primary);
	}

	.strip b {
		color: var(--fds-text-primary);
		font-weight: 600;
	}

	.strip :global(svg) {
		width: 16px;
		height: 16px;
		color: var(--fds-text-tertiary);
	}

	/* === stats === */

	/* the number large in the display font, the label small below it */
	.stats {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 8px;
		margin-top: 28px;
	}

	.stats div {
		padding: 0 20px;
	}

	.stats div + div {
		border-left: 1px solid var(--fds-divider-stroke-default);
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
		font-size: var(--fds-caption-font-size);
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

		.strip li + li {
			border-left: none;
		}

		.stats div {
			padding: 0 12px;
		}

		.stage {
			margin-top: 40px;
		}
	}
</style>
