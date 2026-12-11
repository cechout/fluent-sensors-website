<script lang="ts">
	// one release of the changelog: every release down the left, the notes the way github renders them
	// under the banner, and the files of this release
	import IconBack from '~icons/fluent/chevron-left-20-regular';
	import IconNext from '~icons/fluent/chevron-right-20-regular';
	import IconMenu from '~icons/fluent/navigation-20-regular';
	import ChannelRows from '#lib/components/ChannelRows.svelte';
	import Crumbs from '#lib/components/Crumbs.svelte';
	import NavPane from '#lib/components/NavPane.svelte';
	import PageBar from '#lib/components/PageBar.svelte';
	import Prose from '#lib/components/Prose.svelte';
	import { type ReleasePageData, releasePath, releasePicturePath } from '#lib/releases.ts';

	interface Props extends ReleasePageData {
		canonical?: boolean; // the changelog itself shows the newest release, whose own page is indexed
	}

	let { note, all, canonical = false }: Props = $props();

	let paneOpen = $state(false);

	// the releases either side of this one, for the bar; the list runs newest first, so the older
	// release is the next entry and the newer one the entry before
	let steps = $derived.by(() => {
		const at = all.findIndex((item) => item.version === note.version);
		return { older: all[at + 1] ?? null, newer: at > 0 ? all[at - 1] : null };
	});

	// every release as the pane lists them, the version with the month it came out in
	let items = $derived(
		all.map((item) => ({
			href: releasePath(item.version),
			label: item.version,
			sub: shortDate(item.publishedAt),
			current: item.version === note.version
		}))
	);

	let date = $derived(
		new Date(note.publishedAt).toLocaleDateString('en-US', {
			dateStyle: 'long',
			timeZone: 'UTC'
		})
	);

	function shortDate(iso: string) {
		return new Date(iso).toLocaleDateString('en-US', {
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		});
	}
</script>

<svelte:head>
	<title>Fluent Sensors {note.version}: changelog</title>
	<meta name="description" content={note.intro} />
	{#if canonical}
		<link rel="canonical" href={releasePath(note.version)} />
	{/if}
</svelte:head>

<!--
	the row that stands in for the pane once there is no room beside the notes: the list behind its
	button on the left, and the release either side of this one on the right
-->
<PageBar when="folded">
	<button class="toggle" type="button" aria-expanded={paneOpen} onclick={() => (paneOpen = true)}>
		<IconMenu aria-hidden="true" />
		<span>All releases</span>
	</button>

	<div class="steps">
		{#if steps.older}
			<a
				href={releasePath(steps.older.version)}
				aria-label="Older release, Fluent Sensors {steps.older.version}"
			>
				<IconBack aria-hidden="true" />
				<span>{steps.older.version}</span>
			</a>
		{/if}
		{#if steps.newer}
			<a
				href={releasePath(steps.newer.version)}
				aria-label="Newer release, Fluent Sensors {steps.newer.version}"
			>
				<span>{steps.newer.version}</span>
				<IconNext aria-hidden="true" />
			</a>
		{/if}
	</div>
</PageBar>

<div class="page">
	<!--  every release, the way the navigation view of winui lists pages; the open one is marked  -->
	<NavPane
		label="All releases"
		title="All releases"
		{items}
		offset="var(--bar-offset)"
		bind:open={paneOpen}
	/>

	<main class="post">
		<Crumbs
			parent={{ label: 'Changelog', href: '/changelog/' }}
			title="Fluent Sensors {note.version}"
		/>
		<p class="meta">
			{date}{#if note.subtitle}&nbsp;· {note.subtitle}{/if}
		</p>

		<!--  the banner the notes open with, flat the way github shows it  -->
		{#if note.banner}
			<img
				class="banner"
				src={releasePicturePath(note.version, 0)}
				width={note.banner.width}
				height={note.banner.height}
				alt=""
			/>
		{/if}

		<!--  the notes as github renders them, with the pictures swapped for the copies of this site  -->
		<Prose html={note.html} />

		<!--  the files of this very release, the way the download section offers the newest  -->
		<section class="get" aria-labelledby="get-title">
			<h2 id="get-title">Get Fluent Sensors {note.version}</h2>
			<ChannelRows release={note} exact sideBySide />
		</section>
	</main>
</div>

<style>
	/* the releases on the left, the notes at the width an answer in the questions section reads at */
	.page {
		/*  what the pane has to clear above it: the bar is there only while the pane is folded  */
		--bar-offset: 0px;
		display: grid;
		grid-template-columns: 168px minmax(0, 760px);
		justify-content: center;
		gap: 56px;
		max-width: 1120px;
		margin: 0 auto;
		padding: 64px 24px 96px;
	}

	.post {
		min-width: 0;
	}

	/* === the row under the navbar === */

	/* the hamburger of a minimal navigation view, flat, in the compact control height */
	.toggle {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding: 0 12px 0 8px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: none;
		color: var(--fds-text-primary);
		font-family: inherit;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
	}

	.steps {
		display: flex;
		flex: none;
		gap: 2px;
	}

	/* the step either way, as flat as the button opposite it, with the version as its label */
	.steps a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 32px;
		padding: 0 10px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		font-size: 14px;
		text-decoration: none;
	}

	.toggle:hover,
	.steps a:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.toggle:active,
	.steps a:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	.steps :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}

	.steps a:hover :global(svg) {
		color: var(--fds-accent-text-primary);
	}

	/* === the release === */

	.meta {
		margin: 8px 0 0;
		color: var(--fds-text-tertiary);
	}

	.banner {
		display: block;
		width: 100%;
		height: auto;
		margin-top: 32px;
		border-radius: var(--fds-overlay-corner-radius);
	}

	.get {
		margin-top: 40px;
	}

	.get h2 {
		margin: 0 0 16px;
		font-family: var(--fds-font-family-display);
		font-size: var(--title-read);
		font-weight: 600;
		line-height: var(--title-read-line);
	}

	/* under the width that leaves room for a pane beside the notes, the notes take the whole width and
	   the pane folds behind the button in the row above them */
	@media (max-width: 1007px) {
		.page {
			--bar-offset: var(--page-bar-height);
			/*  the notes keep their reading width; only the pane leaves the row  */
			grid-template-columns: minmax(0, 760px);
			gap: 24px;
		}

		/*  an anchor in the notes has to clear the row as well  */
		:global(:root) {
			scroll-padding-top: calc(var(--navbar-height) + var(--page-bar-height) + 12px);
		}
	}

	@media (max-width: 600px) {
		.page {
			padding: 40px 16px 64px;
		}
	}
</style>
