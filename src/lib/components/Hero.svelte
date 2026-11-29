<script lang="ts">
	// top of the start page: name, pitch and the store button over the glow, the app on a desktop below
	import { Button } from 'fluent-svelte';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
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

	let factList = $derived(
		[
			release && {
				value: release.version,
				label: 'Latest version',
				href: release.url
			},
			facts && {
				value: compactCount(facts.downloads),
				label: 'Downloads on GitHub',
				href: `${AppRepositoryUrl}/releases`
			},
			facts && {
				value: compactCount(facts.stars),
				label: 'Stars on GitHub',
				href: `${AppRepositoryUrl}/stargazers`
			},
			{ value: 'MIT', label: 'Free and open source', href: null }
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

		<!--  the numbers from github, large on the page itself  -->
		<dl class="facts">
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

	/* two text sizes in here and no more: the name in the display size, everything else body large */
	.intro {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: var(--fds-body-large-font-size);
		line-height: 26px;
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
	}

	.lead {
		max-width: 620px;
		margin: 12px 0 0;
		color: var(--fds-text-secondary);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 28px;
	}

	/* a step larger than a winui button, since these two carry the page */
	.actions :global(.button) {
		padding: 9px 24px 11px;
		font-size: var(--fds-body-large-font-size);
		line-height: 24px;
	}

	.actions :global(svg) {
		width: 20px;
		height: 20px;
		margin-right: 10px;
	}

	/* --- facts --- */

	/* the number large in the display font, the label small below it */
	.facts {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 8px;
		margin: 32px 0 0;
		padding: 0;
	}

	.facts div {
		padding: 0 20px;
	}

	.facts div + div {
		border-left: 1px solid var(--fds-divider-stroke-default);
	}

	.facts dd {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.facts dt {
		color: var(--fds-text-secondary);
		font-size: var(--fds-body-font-size);
		line-height: 20px;
	}

	.facts a {
		color: inherit;
		text-decoration: none;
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

		.facts div {
			padding: 0 12px;
		}

		.stage {
			margin-top: 40px;
		}
	}
</style>
