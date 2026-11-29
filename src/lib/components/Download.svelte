<script lang="ts">
	// the three ways to get the app, the newest release and what the hardware access needs
	// the releases sit on a line of their own on the left, so the section title stays a title
	import type { Component } from 'svelte';
	import { Button, InfoBar } from 'fluent-svelte';
	import IconInstaller from '~icons/fluent/arrow-download-24-regular';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';
	import IconPortable from '~icons/fluent/folder-zip-24-regular';
	import IconOpen from '~icons/fluent/open-16-regular';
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

	// the ones before the newest; four of them, the line ends on the last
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
			{#if release}
				<!--
					revisit: release page
					every release gets a page of this site with the blog (M3), and these links point
					there; until then they go to github, while the newest one already carries the
					chevron of a link that stays on the site
				-->
				<a class="headline" href={release.url} target="_blank" rel="noopener">
					<span class="headline-text">
						<span class="sub">Latest release</span>
						<strong class="version">{release.version}</strong>
						<span class="sub">Release notes · {releaseDate}</span>
					</span>
					<IconChevron />
				</a>
			{:else}
				<span class="sub">Latest release</span>
				<strong class="version">GitHub</strong>
				<span class="sub">The version is read at build time</span>
			{/if}

			{#if earlier.length}
				<ol class="earlier">
					{#each earlier as item (item.version)}
						<li>
							<a href={item.url} target="_blank" rel="noopener">
								<span class="dot" aria-hidden="true"></span>
								<span>{item.version}</span>
								<span class="leader" aria-hidden="true"></span>
								<span class="sub">{shortDate(item.publishedAt)}</span>
								<IconOpen />
							</a>
						</li>
					{/each}
				</ol>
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

	/* the grey lines of the release card; the caption size above stays with the channels, where it
	   carries nothing but the version and the file size */
	.sub {
		color: var(--fds-text-tertiary);
		font-size: var(--fds-body-font-size);
	}

	/* === the release card === */

	.latest {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	/* the newest release over the width of the card, a flat winui button pulled back by its own
	   padding so the version keeps the line of the label above it */
	.headline {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 12px;
		margin: -12px -12px 8px;
		padding: 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.headline:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.headline:active {
		background: var(--fds-subtle-fill-tertiary);
	}

	.headline-text {
		display: grid;
	}

	.headline :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}

	.headline:hover :global(svg) {
		color: var(--fds-accent-text-primary);
	}

	.version {
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 40px;
	}

	/* the releases before this one, each a stop on one line */
	.earlier {
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.earlier li {
		position: relative;
	}

	/* the line runs from the first dot to the last, whatever the rows measure */
	.earlier li::before {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 4px;
		width: 1px;
		background: var(--fds-divider-stroke-default);
		content: '';
	}

	.earlier li:first-child::before {
		top: 50%;
	}

	/* a short piece past the last release, so the line stops short rather than ending on a dot */
	.earlier li:last-child::before {
		bottom: calc(50% - 10px);
	}

	/* a flat winui button per release, reaching into the padding of the card like the one above */
	.earlier a {
		display: grid;
		grid-template-columns: 9px auto 1fr auto 16px;
		align-items: center;
		gap: 10px;
		margin: 0 -12px;
		padding: 7px 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.earlier a:hover {
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-accent-text-primary);
	}

	.earlier a:active {
		background: var(--fds-subtle-fill-tertiary);
	}

	.earlier a :global(svg) {
		width: 16px;
		height: 16px;
		color: var(--fds-text-tertiary);
	}

	.earlier a:hover :global(svg) {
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

	/* the dotted line that ties a version to its date */
	.leader {
		align-self: center;
		height: 1px;
		background: repeating-linear-gradient(
			to right,
			var(--fds-text-tertiary) 0 1px,
			transparent 1px 4px
		);
	}

	/* down at the bottom edge, however tall the card ends up beside the channels */
	.all {
		margin-top: auto;
		padding-top: 12px;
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
