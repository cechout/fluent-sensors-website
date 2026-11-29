<script lang="ts">
	// the three ways to get the app, the newest release and what the hardware access needs
	// design variants: the release card beside the channels, the facts inside the channel cards, or the
	// channels over a rail of the releases so far
	import type { Component } from 'svelte';
	import { Button, InfoBar } from 'fluent-svelte';
	import IconArrow from '~icons/fluent/arrow-right-20-regular';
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

	// the version and the file size sit on the channel itself, so the section title stays a title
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

	// the previous ones; the newest is the card of its own
	let earlier = $derived(history.slice(1));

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

{#snippet glow(id: string)}
	{#if id === 'store'}
		<TileGlow
			hue="var(--fds-accent-default)"
			at={variants.tileGlow}
			fade={variants.tileGlowFade}
		/>
	{/if}
{/snippet}

<!--  a channel as a card, three of them beside each other  -->
{#snippet card(channel: Channel)}
	{@const Icon = channel.icon}
	<article class="channel">
		{@render glow(channel.id)}
		<span class="channel-icon"><Icon /></span>
		<h3>{channel.title}</h3>
		<p class="meta">{channel.meta}</p>
		<p class="text">{channel.text}</p>
		<Button
			variant={channel.accent ? 'accent' : 'standard'}
			href={channel.href}
			target="_blank"
			rel="noopener"
		>
			{channel.label}
		</Button>
	</article>
{/snippet}

<!--  a channel as a row, three of them stacked beside the release card  -->
{#snippet row(channel: Channel)}
	{@const Icon = channel.icon}
	<article class="channel row">
		{@render glow(channel.id)}
		<span class="channel-icon"><Icon /></span>
		<div class="row-text">
			<h3>{channel.title}</h3>
			<p class="text">{channel.text}</p>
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
{/snippet}

<section class="download" id="download" aria-labelledby="download-title">
	<SectionHeader tag="Download" title="Get Fluent Sensors." id="download-title">
		Free, from the Microsoft Store or straight from GitHub.
	</SectionHeader>

	{#if variants.downloadLayout === 'split'}
		<div class="split">
			<!--  the newest release large, the ones before it under it  -->
			<article class="latest">
				<span class="meta">Latest release</span>
				{#if release}
					<strong class="version">{release.version}</strong>
					<span class="meta">{releaseDate}</span>
					<a class="go" href={release.url} target="_blank" rel="noopener">
						Release notes <IconArrow />
					</a>
				{:else}
					<strong class="version">GitHub</strong>
					<span class="meta">The version is read at build time</span>
				{/if}

				{#if earlier.length}
					<ul class="earlier">
						{#each earlier.slice(0, 4) as item (item.version)}
							<li>
								<a href={item.url} target="_blank" rel="noopener">
									<span>{item.version}</span>
									<span class="meta">{shortDate(item.publishedAt)}</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}

				<a class="all" href="{AppRepositoryUrl}/releases" target="_blank" rel="noopener">
					All releases on GitHub
				</a>
			</article>

			<div class="rows">
				{#each channels as channel (channel.id)}
					{@render row(channel)}
				{/each}
			</div>
		</div>
	{:else}
		<div class="channels">
			{#each channels as channel (channel.id)}
				{@render card(channel)}
			{/each}
		</div>

		{#if variants.downloadLayout === 'timeline' && history.length}
			<!--  every published release as a stop on one rail, newest first  -->
			<nav class="rail" aria-label="Releases">
				<ol>
					{#each history.slice(0, 5) as item (item.version)}
						<li>
							<a href={item.url} target="_blank" rel="noopener">
								<span class="dot" aria-hidden="true"></span>
								<strong>{item.version}</strong>
								<span class="meta">{shortDate(item.publishedAt)}</span>
							</a>
						</li>
					{/each}
					<li class="last">
						<a href="{AppRepositoryUrl}/releases" target="_blank" rel="noopener">
							<span class="dot" aria-hidden="true"></span>
							<strong>All releases <IconArrow /></strong>
							<span class="meta">on GitHub</span>
						</a>
					</li>
				</ol>
			</nav>
		{:else if release}
			<p class="more">
				Version {release.version} from {releaseDate}.
				<a href={release.url} target="_blank" rel="noopener">Release notes</a>
				·
				<a href="{AppRepositoryUrl}/releases" target="_blank" rel="noopener">
					All releases
				</a>
			</p>
		{/if}
	{/if}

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

	/* === the channels === */

	.channels {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
	}

	/* isolated, so the glow of the store channel lies over its background and under its text */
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

	.text {
		margin: 0 0 16px;
		color: var(--fds-text-secondary);
	}

	.channels .text {
		flex: 1;
	}

	.meta {
		margin: 0;
		color: var(--fds-text-tertiary);
		font-size: var(--fds-caption-font-size);
	}

	.meta:empty {
		display: none;
	}

	.more {
		margin: 12px 0 0;
		color: var(--fds-text-secondary);
	}

	/* === release card beside the channels === */

	.split {
		display: grid;
		grid-template-columns: 1fr 1.6fr;
		gap: 12px;
	}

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

	/* the releases before this one, one line each */
	.earlier {
		width: 100%;
		margin: 16px 0 0;
		padding: 0;
		border-top: 1px solid var(--fds-divider-stroke-default);
		list-style: none;
	}

	.earlier a {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 7px 0;
		border-bottom: 1px solid var(--fds-divider-stroke-default);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.earlier a:hover {
		color: var(--fds-accent-text-primary);
	}

	.all {
		margin-top: 16px;
		color: var(--fds-text-secondary);
	}

	.rows {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	/* the channel lies down: icon, text, then the button on the right */
	.row {
		flex: 1;
		flex-direction: row;
		align-items: center;
		gap: 16px;
	}

	.row .row-text {
		flex: 1;
	}

	.row h3 {
		margin: 0;
	}

	.row .text {
		margin: 0;
	}

	.row-action {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
	}

	/* === the rail === */

	/* one line through the stops, so the releases read as a run and not as a list */
	.rail {
		margin-top: 12px;
		padding: 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	.rail ol {
		position: relative;
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rail ol::before {
		position: absolute;
		top: 4px;
		right: 8px;
		left: 4px;
		height: 1px;
		background: var(--fds-divider-stroke-default);
		content: '';
	}

	.rail a {
		display: grid;
		gap: 2px;
		padding-right: 12px;
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.rail .dot {
		width: 9px;
		height: 9px;
		border: 1px solid var(--fds-accent-default);
		border-radius: 50%;
		background: var(--fds-solid-background-base);
	}

	.rail a:hover .dot {
		background: var(--fds-accent-default);
	}

	.rail strong {
		margin-top: 6px;
		font-weight: 600;
	}

	.rail .last strong {
		display: flex;
		align-items: center;
		gap: 4px;
		color: var(--fds-accent-text-primary);
	}

	.rail :global(svg) {
		width: 14px;
		height: 14px;
	}

	.go {
		display: flex;
		align-items: center;
		gap: 4px;
		margin-top: 8px;
		color: var(--fds-accent-text-primary);
		font-weight: 600;
		text-decoration: none;
	}

	.go :global(svg) {
		width: 16px;
		height: 16px;
		transition: transform 167ms; /* fast duration of winui */
	}

	.go:hover :global(svg) {
		transform: translateX(3px);
	}

	.note {
		margin-top: 12px;
	}

	@media (max-width: 900px) {
		.channels,
		.split {
			grid-template-columns: 1fr;
		}

		.rail ol {
			grid-auto-flow: row;
		}

		.rail ol::before {
			display: none;
		}

		.rail a {
			grid-template-columns: 9px 1fr auto;
			align-items: center;
			gap: 10px;
			padding: 7px 0;
		}

		.rail strong {
			margin-top: 0;
		}
	}

	@media (max-width: 600px) {
		.download {
			padding: 64px 16px 0;
		}

		.row {
			flex-direction: column;
			align-items: flex-start;
		}

		.row-action {
			align-items: flex-start;
		}
	}
</style>
