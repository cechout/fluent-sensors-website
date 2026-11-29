<script lang="ts">
	// the three ways to get the app, the current version and what the hardware access needs
	import { Button, InfoBar } from 'fluent-svelte';
	import IconInstaller from '~icons/fluent/arrow-download-24-regular';
	import IconPortable from '~icons/fluent/folder-zip-24-regular';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import TileGlow from '#lib/components/TileGlow.svelte';
	import {
		AppRepositoryUrl,
		InstallerUrl,
		type LatestRelease,
		type ReleaseAsset,
		StoreUrl
	} from '#lib/releases.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		release: LatestRelease | null;
	}

	let { release }: Props = $props();

	let releaseDate = $derived(
		release
			? new Date(release.publishedAt).toLocaleDateString('en-US', {
					dateStyle: 'long',
					timeZone: 'UTC'
				})
			: ''
	);

	function size(asset?: ReleaseAsset) {
		return asset ? `${Math.round(asset.size / 1048576)} MB` : '';
	}
</script>

<section class="download" id="download" aria-labelledby="download-title">
	<SectionHeader
		tag="Download"
		title="Get Fluent Sensors."
		id="download-title"
		icon={IconInstaller}
	>
		Free, from the Microsoft Store or straight from GitHub.
		{#if release}
			Version {release.version}, released {releaseDate}.
			<a href={release.url} target="_blank" rel="noopener">Release notes</a>
		{:else}
			<a href="{AppRepositoryUrl}/releases" target="_blank" rel="noopener">
				All releases on GitHub
			</a>
		{/if}
	</SectionHeader>

	<div class="channels">
		<!--  microsoft store, the way most people should take it  -->
		<article class="channel">
			<TileGlow hue="var(--fds-accent-default)" at={variants.tileGlow} />
			<span class="channel-icon"><IconStore /></span>
			<h3>Microsoft Store</h3>
			<p>
				Updates through the Store. Adds the widget for the Windows Widgets board. Windows
				11.
			</p>
			<Button variant="accent" href={StoreUrl} target="_blank" rel="noopener">
				Get it from Microsoft Store
			</Button>
		</article>

		<!--  installer  -->
		<article class="channel">
			<span class="channel-icon"><IconInstaller /></span>
			<h3>Installer</h3>
			<p>Updates itself from inside the app. Windows 10 and 11.</p>
			<Button href={release?.installer?.url ?? InstallerUrl}>
				Download installer {size(release?.installer)}
			</Button>
		</article>

		<!--  portable  -->
		<!--  (its file name carries the version, so it needs the loaded release)  -->
		<article class="channel">
			<span class="channel-icon"><IconPortable /></span>
			<h3>Portable</h3>
			<p>
				A zip to run from any folder, no installation. Updates itself too. Windows 10 and
				11.
			</p>
			<Button href={release?.portable?.url ?? `${AppRepositoryUrl}/releases/latest`}>
				Download zip {size(release?.portable)}
			</Button>
		</article>
	</div>

	<!--  pawnio note  -->
	<div class="note">
		<InfoBar
			severity="caution"
			closable={false}
			title="Install PawnIO as well"
			message="Fluent Sensors runs with administrator rights. LibreHardwareMonitor reads CPU temperature and power, motherboard sensors and memory timings through the PawnIO driver, which is installed on its own; without it those stay empty. GPU, storage, network and memory readings work either way."
		>
			<Button slot="action" href="https://pawnio.eu" target="_blank" rel="noopener">
				Get PawnIO
			</Button>
		</InfoBar>
	</div>
</section>

<style>
	.download {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	.channels {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
	}

	/* isolated, so the glow of the store card lies over its background and under its text */
	.channel {
		position: relative;
		display: flex;
		isolation: isolate;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.channel-icon :global(svg) {
		width: 24px;
		height: 24px;
		color: var(--fds-accent-text-primary);
	}

	h3 {
		margin: 8px 0 0;
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	.channel p {
		flex: 1;
		margin: 0 0 16px;
		color: var(--fds-text-secondary);
	}

	.note {
		margin-top: 12px;
	}

	@media (max-width: 900px) {
		.channels {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 600px) {
		.download {
			padding: 64px 16px 0;
		}
	}
</style>
