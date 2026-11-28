<script lang="ts">
	// top of the start page: name, pitch, the store button and the live app preview with its switches
	import { onMount } from 'svelte';
	import { Button, ToggleSwitch } from 'fluent-svelte';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import appIcon from '#lib/assets/icon.png';
	import AppPreview from '#lib/preview/AppPreview.svelte';
	import { StoreUrl, type LatestRelease } from '#lib/releases.ts';

	interface Props {
		release: LatestRelease | null;
	}

	let { release }: Props = $props();

	// the preview follows the system theme until the switch is used
	let theme = $state<'system' | 'light' | 'dark'>('system');
	let systemDark = $state(false);
	let typeColors = $state(true);

	let dark = $derived(theme === 'system' ? systemDark : theme === 'dark');

	onMount(() => {
		const query = matchMedia('(prefers-color-scheme: dark)');
		systemDark = query.matches;
		const follow = () => (systemDark = query.matches);
		query.addEventListener('change', follow);
		return () => query.removeEventListener('change', follow);
	});
</script>

<section class="hero">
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

	<!--  live preview and its switches  -->
	<div class="switches">
		<ToggleSwitch
			bind:checked={() => dark, (value: boolean) => (theme = value ? 'dark' : 'light')}
		>
			Dark theme
		</ToggleSwitch>
		<ToggleSwitch bind:checked={typeColors}>Color by sensor type</ToggleSwitch>
	</div>
	<AppPreview {theme} {typeColors} />
</section>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		gap: 24px;
		max-width: 1120px;
		margin: 0 auto;
		padding: 64px 24px 0;
	}

	.intro {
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

	.switches {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px 32px;
		margin-top: 16px;
	}

	@media (max-width: 600px) {
		.hero {
			padding: 40px 16px 0;
		}

		h1 {
			font-size: var(--fds-title-large-font-size);
		}
	}
</style>
