<script lang="ts">
	// top of the start page: name, one line of pitch and the store button over the glow, the app below
	import { Button } from 'fluent-svelte';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import appIcon from '#lib/assets/icon.png';
	import HeroBackdrop from '#lib/components/HeroBackdrop.svelte';
	import HeroStage from '#lib/components/HeroStage.svelte';
	import { type LatestRelease, StoreUrl } from '#lib/releases.ts';
	import { compactCount, type RepositoryFacts } from '#lib/repository.ts';

	interface Props {
		release: LatestRelease | null;
		facts: RepositoryFacts | null;
	}

	let { release, facts }: Props = $props();

	let factList = $derived(
		[
			release && {
				value: release.version,
				label: 'Latest version'
			},
			facts && {
				value: compactCount(facts.downloads),
				label: 'Downloads on GitHub'
			},
			facts && {
				value: compactCount(facts.stars),
				label: 'Stars on GitHub'
			},
			{ value: 'MIT', label: 'Free and open source' }
		].filter((fact) => fact !== null)
	);
</script>

<section class="hero">
	<HeroBackdrop />

	<!--  name and pitch  -->
	<div class="intro">
		<img class="icon" src={appIcon} alt="" width="72" height="72" />
		<h1>Fluent Sensors</h1>
		<p class="lead">
			Every sensor of your PC, in a native Windows 11 app. Temperatures, loads, clocks and
			power in a sensor list, live graphs, desktop widgets and your taskbar. Free and open
			source.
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
					<dd>{fact.value}</dd>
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

	/* two blocks and two text sizes: the name in the display size, the line below it body large */
	.intro {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: var(--fds-body-large-font-size);
		line-height: 30px;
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

	.lead {
		max-width: 620px;
		margin: 16px 0 0;
		color: var(--fds-text-secondary);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 28px;
	}

	/* roomier than a standard winui button and semibold, so the two carry more than the other buttons
	   on the page without leaving the type ramp */
	.actions :global(.button) {
		padding: 10px 24px 12px;
		font-weight: 600;
	}

	.actions :global(svg) {
		width: 16px;
		height: 16px;
		margin-right: 8px;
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
