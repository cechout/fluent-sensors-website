<script lang="ts">
	// the three ways to get the app as rows: the store, the installer and the zip, each with its button
	// in the download section they offer the newest release, one under the other; under a release in the
	// changelog the files of that release side by side, and one whose file it does not have is left out
	import type { Component } from 'svelte';
	import { Button } from 'fluent-svelte';
	import IconInstaller from '~icons/fluent/arrow-download-24-regular';
	import IconPortable from '~icons/fluent/folder-zip-24-regular';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import TileGlow from '#lib/components/TileGlow.svelte';
	import {
		AppRepositoryUrl,
		InstallerUrl,
		type LatestRelease,
		type ReleaseAsset,
		StoreUrl
	} from '#lib/releases.ts';

	interface Props {
		release: LatestRelease | null;
		exact?: boolean; // the files of this release only, never the newest in their place
		sideBySide?: boolean;
	}

	let { release, exact = false, sideBySide = false }: Props = $props();

	interface Channel {
		id: string;
		title: string;
		text: string;
		meta: string;
		href?: string;
		label: string;
		icon: Component;
		accent?: boolean;
	}

	// the version and the file size sit on the channel they belong to
	let channels = $derived(
		(
			[
				{
					id: 'store',
					title: 'Microsoft Store',
					text: 'Updates through the Store. Adds the widget for the Windows Widgets board. Windows 11.',
					meta: 'Always the current version',
					href: StoreUrl,
					label: 'Get it from Microsoft Store',
					icon: IconStore,
					accent: true
				},
				{
					id: 'installer',
					title: 'Installer',
					text: 'Updates itself from inside the app. Windows 10 and 11.',
					meta: facts(release?.installer),
					href: release?.installer?.url ?? (exact ? undefined : InstallerUrl),
					label: 'Download installer',
					icon: IconInstaller
				},
				{
					id: 'portable',
					title: 'Portable',
					text: 'A zip to run from any folder, no installation. Updates itself too. Windows 10 and 11.',
					meta: facts(release?.portable),
					href:
						release?.portable?.url ??
						(exact ? undefined : `${AppRepositoryUrl}/releases/latest`),
					label: 'Download zip',
					icon: IconPortable
				}
			] satisfies Channel[]
		).filter((channel) => channel.href)
	);

	function facts(asset?: ReleaseAsset) {
		if (!asset || !release) return '';
		return `${release.version} · ${Math.round(asset.size / 1048576)} MB`;
	}
</script>

<div class="rows" class:columns={sideBySide}>
	{#each channels as channel (channel.id)}
		{@const Icon = channel.icon}
		<article class="channel">
			{#if channel.id === 'store'}
				<TileGlow hue="var(--fds-accent-default)" />
			{/if}
			<span class="channel-icon"><Icon /></span>
			<div class="row-text">
				<h3>{channel.title}</h3>
				<p>{channel.text}</p>
			</div>
			<div class="row-action">
				<span class="meta">{channel.meta}</span>
				<Button
					variant={channel.accent ? 'accent' : 'standard'}
					href={channel.href}
					target="_blank"
					rel="noopener"
				>
					{channel.label}
				</Button>
			</div>
		</article>
	{/each}
</div>

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	/* icon, text, then the button on the right
	   isolated, so the glow of the store channel lies over its background and under its text */
	.channel {
		position: relative;
		display: flex;
		flex: 1;
		isolation: isolate;
		align-items: center;
		gap: 16px;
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

	.row-text {
		flex: 1;
	}

	h3 {
		margin: 0;
		font-size: var(--title-card);
		font-weight: 600;
		line-height: var(--title-card-line);
	}

	.row-text p {
		margin: 0;
		color: var(--fds-text-secondary);
		line-height: var(--text-card-line);
	}

	.row-action {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
	}

	/* side by side, each channel a card of its own: icon, title and text, then the size and the button
	   at its foot, so the three buttons stand on one line */
	.columns {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
	}

	.columns .channel {
		flex-direction: column;
		align-items: flex-start;
	}

	.columns .row-action {
		align-items: flex-start;
	}

	/* the one place the caption size is left for: the version and the file size */
	.meta {
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
	}

	.meta:empty {
		display: none;
	}

	@media (max-width: 600px) {
		.channel {
			flex-direction: column;
			align-items: flex-start;
		}

		.row-action {
			align-items: flex-start;
		}
	}
</style>
