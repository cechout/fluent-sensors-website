<script lang="ts">
	// one release of the changelog: every release down the left, the notes the way github renders them
	// under the banner, and the files of this release
	import ChannelRows from '#lib/components/ChannelRows.svelte';
	import Crumbs from '#lib/components/Crumbs.svelte';
	import NavPane from '#lib/components/NavPane.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import Prose from '#lib/components/Prose.svelte';
	import { type ReleasePageData, releasePath, releasePicturePath } from '#lib/releases.ts';

	interface Props extends ReleasePageData {
		canonical?: boolean; // the changelog itself shows the newest release, whose own page is indexed
	}

	let { note, all, canonical = false }: Props = $props();

	// the releases either side of this one, for the foot of the page; the list runs newest first, so the
	// older release is the next entry and the newer one the entry before
	let steps = $derived.by(() => {
		const at = all.findIndex((item) => item.version === note.version);
		return { older: all[at + 1] ?? null, newer: at > 0 ? all[at - 1] : null };
	});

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

<div class="page">
	<!--  every release, the way the navigation view of winui lists pages; the open one is marked  -->
	<NavPane label="All releases" title="All releases">
		<ol class="rail">
			{#each all as item (item.version)}
				<li>
					<a
						href={releasePath(item.version)}
						aria-current={item.version === note.version ? 'page' : undefined}
					>
						<span>{item.version}</span>
						<span class="sub">{shortDate(item.publishedAt)}</span>
					</a>
				</li>
			{/each}
		</ol>
	</NavPane>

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

		<!--  the step either way, so the release next door is reachable with the pane folded as well  -->
		{#if steps.older || steps.newer}
			<Pager
				label="Other releases"
				before={steps.older
					? {
							href: releasePath(steps.older.version),
							caption: 'Older release',
							label: 'Fluent Sensors ' + steps.older.version
						}
					: null}
				after={steps.newer
					? {
							href: releasePath(steps.newer.version),
							caption: 'Newer release',
							label: 'Fluent Sensors ' + steps.newer.version
						}
					: null}
			/>
		{/if}
	</main>
</div>

<style>
	/* the releases on the left, the notes at the width an answer in the questions section reads at */
	.page {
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

	.sub {
		color: var(--fds-text-tertiary);
	}

	/* === the releases down the left === */

	/* where the list stands and when it folds is the panes business; this is only its look */
	.rail {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* an item of the navigation view, in its compact height: quiet until the pointer comes, the open page
	   on a fill of its own with a short pill of the accent at its left edge; version and date in two
	   columns from the left */
	.rail a {
		position: relative;
		display: grid;
		grid-template-columns: 44px auto;
		align-items: center;
		gap: 8px;
		height: 32px;
		padding: 0 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.rail a:hover,
	.rail a[aria-current='page'] {
		background: var(--fds-subtle-fill-secondary);
	}

	.rail a:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	.rail a[aria-current='page']::before {
		position: absolute;
		top: 50%;
		left: 0;
		width: 3px;
		height: 16px;
		margin-top: -8px;
		border-radius: 2px;
		background: var(--fds-accent-default);
		content: '';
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
	   the pane folds into the menu button above them; the pager at their foot still leads on */
	@media (max-width: 1007px) {
		.page {
			/*  the notes keep their reading width; only the pane leaves the row  */
			grid-template-columns: minmax(0, 760px);
			gap: 24px;
		}
	}

	@media (max-width: 600px) {
		.page {
			padding: 40px 16px 64px;
		}
	}
</style>
