<script lang="ts">
	// top of the start page: name, pitch and the store button over a soft glow, the app on a desktop below
	import { Button } from 'fluent-svelte';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import appIcon from '#lib/assets/icon.png';
	import HeroStage from '#lib/components/HeroStage.svelte';
	import { StoreUrl, type LatestRelease } from '#lib/releases.ts';

	interface Props {
		release: LatestRelease | null;
	}

	let { release }: Props = $props();
</script>

<section class="hero">
	<!--  glow in the greens of the app icon, with a touch of the accent blue  -->
	<div class="backdrop" aria-hidden="true"></div>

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
		{#if release}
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

	/* --- backdrop --- */

	/* blurred color fields from the app icon (#44b248, #aeffb1) and the windows accent; fade into the page */
	.backdrop {
		--green: light-dark(rgb(68 178 72 / 0.3), rgb(68 178 72 / 0.32));
		--mint: light-dark(rgb(174 255 177 / 0.8), rgb(55 139 58 / 0.38));
		--blue: light-dark(rgb(76 194 255 / 0.28), rgb(0 103 192 / 0.36));

		position: absolute;
		top: 0;
		right: 0;
		left: 0;
		height: 720px;
		pointer-events: none;
		background:
			radial-gradient(38% 55% at 18% 18%, var(--green), transparent 70%),
			radial-gradient(32% 48% at 82% 12%, var(--blue), transparent 70%),
			radial-gradient(45% 55% at 55% 62%, var(--mint), transparent 70%);
		mask-image: linear-gradient(to bottom, black 55%, transparent);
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
