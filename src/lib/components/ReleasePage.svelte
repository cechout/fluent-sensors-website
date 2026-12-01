<script lang="ts">
	// one release of the changelog: every release down the left, the notes the way github renders them
	// under the banner, the files of this release, and the way to the release before and after it
	import ChannelRows from '#lib/components/ChannelRows.svelte';
	import Crumbs from '#lib/components/Crumbs.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import Prose from '#lib/components/Prose.svelte';
	import { type ReleasePageData, releasePath, releasePicturePath } from '#lib/releases.ts';

	interface Props extends ReleasePageData {
		canonical?: boolean; // the changelog itself shows the newest release, whose own page is indexed
	}

	let { note, newer, older, all, canonical = false }: Props = $props();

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
	<nav class="rail" aria-label="All releases">
		<span class="rail-title">All releases</span>
		<ol>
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
	</nav>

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
			<ChannelRows release={note} exact />
		</section>

		<Pager
			label="Other releases"
			before={older
				? { href: releasePath(older), caption: 'Release before', label: older }
				: null}
			after={newer
				? { href: releasePath(newer), caption: 'Release after', label: newer }
				: null}
		/>
	</main>
</div>

<style>
	/* the releases on the left, the notes at the width an answer in the questions section reads at */
	.page {
		display: grid;
		grid-template-columns: 220px minmax(0, 760px);
		justify-content: center;
		gap: 48px;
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

	/* stays in view while the notes scroll, and scrolls itself once the list outgrows the window */
	.rail {
		position: sticky;
		top: calc(var(--navbar-height) + 24px);
		align-self: start;
		max-height: calc(100vh - var(--navbar-height) - 48px);
		overflow-y: auto;
	}

	.rail-title {
		display: block;
		margin: 6px 0 8px 12px;
		color: var(--fds-text-secondary);
		font-weight: 600;
	}

	.rail ol {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* an item of the navigation view: quiet until the pointer comes, the open page on a fill of its own
	   with a short pill of the accent at its left edge */
	.rail a {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		height: 36px;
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
		font-size: var(--fds-subtitle-font-size);
		font-weight: 600;
		line-height: 28px;
	}

	/* below that the notes take the whole width; the pager at their foot still leads on */
	@media (max-width: 900px) {
		.page {
			grid-template-columns: minmax(0, 1fr);
		}

		.rail {
			display: none;
		}
	}

	@media (max-width: 600px) {
		.page {
			padding: 40px 16px 64px;
		}
	}
</style>
