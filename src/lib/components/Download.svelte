<script lang="ts">
	// the three ways to get the app, the newest release and what the hardware access needs
	// the releases sit on a line of their own on the left, so the section title stays a title
	import type { Component } from 'svelte';
	import { Button, InfoBar } from 'fluent-svelte';
	import IconInstaller from '~icons/fluent/arrow-download-24-regular';
	import IconPortable from '~icons/fluent/folder-zip-24-regular';
	import IconStore from '~icons/fluent/store-microsoft-24-regular';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import TileGlow from '#lib/components/TileGlow.svelte';
	import {
		AppRepositoryUrl,
		InstallerUrl,
		type LatestRelease,
		type ReleaseAsset,
		type ReleaseSummary,
		StoreUrl
	} from '#lib/releases.ts';
	import { variants } from '#lib/variants.svelte.ts';

	interface Props {
		release: LatestRelease | null;
		history: ReleaseSummary[];
	}

	let { release, history }: Props = $props();

	interface Channel {
		id: string;
		title: string;
		text: string;
		meta: string;
		href: string;
		label: string;
		icon: Component;
		accent?: boolean;
	}

	let releaseDate = $derived(release ? longDate(release.publishedAt) : '');

	// the version and the file size sit on the channel they belong to
	let channels: Channel[] = $derived([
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
			href: release?.installer?.url ?? InstallerUrl,
			label: 'Download installer',
			icon: IconInstaller
		},
		{
			id: 'portable',
			title: 'Portable',
			text: 'A zip to run from any folder, no installation. Updates itself too. Windows 10 and 11.',
			meta: facts(release?.portable),
			href: release?.portable?.url ?? `${AppRepositoryUrl}/releases/latest`,
			icon: IconPortable,
			label: 'Download zip'
		}
	]);

	// the ones before the newest; four of them, the line runs out under the last
	let earlier = $derived(history.slice(1, 5));

	function facts(asset?: ReleaseAsset) {
		if (!asset || !release) return '';
		return `${release.version} · ${Math.round(asset.size / 1048576)} MB`;
	}

	function longDate(iso: string) {
		return new Date(iso).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
	}

	function shortDate(iso: string) {
		return new Date(iso).toLocaleDateString('en-US', {
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		});
	}
</script>

<section class="download" id="download" aria-labelledby="download-title">
	<SectionHeader tag="Download" title="Get Fluent Sensors." id="download-title">
		Free, from the Microsoft Store or straight from GitHub.
	</SectionHeader>

	<div class="split">
		<!--  the newest release, then the ones before it as stops on a line  -->
		<article class="latest">
			<span class="meta">Latest release</span>
			{#if release}
				<strong class="version">{release.version}</strong>
				<span class="meta">{releaseDate}</span>
				<!--
					revisit: release page
					the notes live on github until the blog (M3) gives every release a page of this
					site; the link then points there and turns into an inside link by itself
				-->
				<LinkButton href={release.url}>Release notes</LinkButton>
			{:else}
				<strong class="version">GitHub</strong>
				<span class="meta">The version is read at build time</span>
			{/if}

			{#if earlier.length}
				<ol class="earlier">
					{#each earlier as item (item.version)}
						<li>
							<a href={item.url} target="_blank" rel="noopener">
								<span class="dot" aria-hidden="true"></span>
								<span>{item.version}</span>
								<span class="meta">{shortDate(item.publishedAt)}</span>
							</a>
						</li>
					{/each}
				</ol>
				<!--  the line does not stop, it runs out  -->
				<div class="tail" aria-hidden="true">
					<span></span>
					<span></span>
					<span></span>
				</div>
			{/if}

			<div class="all">
				<LinkButton href="{AppRepositoryUrl}/releases">All releases on GitHub</LinkButton>
			</div>
		</article>

		<div class="rows">
			{#each channels as channel (channel.id)}
				{@const Icon = channel.icon}
				<article class="channel">
					{#if channel.id === 'store'}
						<TileGlow
							hue="var(--fds-accent-default)"
							at={variants.tileGlow}
							fade={variants.tileGlowFade}
						/>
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

	.split {
		display: grid;
		grid-template-columns: 1fr 1.6fr;
		gap: 12px;
	}

	.meta {
		margin: 0;
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
	}

	.meta:empty {
		display: none;
	}

	/* === the release card === */

	.latest {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.version {
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 40px;
	}

	/* the releases before this one, each a stop on one line */
	.earlier {
		position: relative;
		width: 100%;
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
	}

	.earlier::before {
		position: absolute;
		top: 15px;
		bottom: 0;
		left: 4px;
		width: 1px;
		background: var(--fds-divider-stroke-default);
		content: '';
	}

	.earlier a {
		display: grid;
		grid-template-columns: 9px 1fr auto;
		align-items: center;
		gap: 12px;
		padding: 5px 0;
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.earlier a:hover {
		color: var(--fds-accent-text-primary);
	}

	.dot {
		z-index: 1;
		width: 9px;
		height: 9px;
		border: 1px solid var(--fds-accent-default);
		border-radius: 50%;
		background: var(--fds-card-background-default);
	}

	.earlier a:hover .dot {
		background: var(--fds-accent-default);
	}

	/* three dots under the last stop, each one fainter than the one above it */
	.tail {
		display: grid;
		grid-template-columns: 9px;
		justify-items: center;
		gap: 5px;
		padding-top: 6px;
	}

	.tail span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--fds-accent-default);
	}

	.tail span:nth-child(1) {
		opacity: 0.4;
	}

	.tail span:nth-child(2) {
		opacity: 0.22;
	}

	.tail span:nth-child(3) {
		opacity: 0.1;
	}

	.all {
		margin-top: 16px;
	}

	/* === the channels === */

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
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	.row-text p {
		margin: 0;
		color: var(--fds-text-secondary);
	}

	.row-action {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
	}

	.note {
		margin-top: 12px;
	}

	@media (max-width: 900px) {
		.split {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 600px) {
		.download {
			padding: 64px 16px 0;
		}

		.channel {
			flex-direction: column;
			align-items: flex-start;
		}

		.row-action {
			align-items: flex-start;
		}
	}
</style>
