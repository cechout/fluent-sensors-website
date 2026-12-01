<script lang="ts">
	// one release on a page of its own: every release down the left, the notes the way github renders
	// them under the banner, the files of this release, and the way to the release before and after it
	import IconBack from '~icons/fluent/chevron-left-20-regular';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';
	import Banner from '#lib/components/Banner.svelte';
	import ChannelRows from '#lib/components/ChannelRows.svelte';
	import { releasePath, releasePicturePath } from '#lib/releases.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let note = $derived(data.note);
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
	<title>Fluent Sensors {note.version}: release notes</title>
	<meta name="description" content={note.intro} />
</svelte:head>

<div class="page">
	<!--  every release, the way the navigation view of winui lists pages; the open one is marked  -->
	<nav class="rail" aria-label="All releases">
		<span class="rail-title">All releases</span>
		<ol>
			{#each data.all as item (item.version)}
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
		<!--  the head of a windows settings page: the way back and the name of the page on one line  -->
		<h1 class="crumbs">
			<a href="/blog/">Blog</a>
			<IconChevron aria-hidden="true" />
			<span>Fluent Sensors {note.version}</span>
		</h1>
		<p class="meta">
			{date}{#if note.subtitle}&nbsp;· {note.subtitle}{/if}
		</p>

		{#if note.banner}
			<div class="banner">
				<Banner
					src={releasePicturePath(note.version, 0)}
					width={note.banner.width}
					height={note.banner.height}
					tall="2 / 1"
				/>
			</div>
		{/if}

		<!--  the notes as github renders them, with the pictures swapped for the copies of this site  -->
		<div class="notes">
			{@html note.html}
		</div>

		<!--  the files of this very release, the way the download section offers the newest  -->
		<section class="get" aria-labelledby="get-title">
			<h2 id="get-title">Get Fluent Sensors {note.version}</h2>
			<ChannelRows release={note} exact />
		</section>

		<nav class="pager" aria-label="Other releases">
			{#if data.older}
				<a class="step" href={releasePath(data.older)}>
					<IconBack />
					<span>
						<span class="sub">Release before</span><strong>{data.older}</strong>
					</span>
				</a>
			{/if}
			{#if data.newer}
				<a class="step newer" href={releasePath(data.newer)}>
					<span><span class="sub">Release after</span><strong>{data.newer}</strong></span>
					<IconChevron />
				</a>
			{/if}
		</nav>
	</main>
</div>

<style>
	/* the navigation on the left, the post at the width an answer in the questions section reads at */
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

	/* stays in view while the post scrolls, and scrolls itself once the list outgrows the window */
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

	/* === head === */

	/* the breadcrumb bar of windows settings in the title size; the parent is a step quieter and
	   comes up under the pointer */
	.crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.crumbs a {
		color: var(--fds-text-secondary);
		text-decoration: none;
	}

	.crumbs a:hover {
		color: var(--fds-text-primary);
	}

	.crumbs a:active {
		color: var(--fds-text-tertiary);
	}

	.crumbs :global(svg) {
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}

	.meta {
		margin: 8px 0 0;
		color: var(--fds-text-tertiary);
	}

	.banner {
		margin-top: 32px;
		overflow: hidden;
		border-radius: var(--fds-overlay-corner-radius);
	}

	/* === the notes === */

	/* the html comes from github, so every rule reaches into it with :global */
	.notes {
		margin-top: 32px;
		line-height: 1.6;
	}

	/* the first paragraph is the intro of the release and reads as the lead of the page */
	.notes > :global(p:first-child) {
		color: var(--fds-text-secondary);
		font-size: var(--fds-body-large-font-size);
		line-height: 28px;
	}

	.notes :global(h2),
	.notes :global(h3) {
		margin: 32px 0 12px;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		font-weight: 600;
		line-height: 28px;
	}

	.notes :global(p),
	.notes :global(ul),
	.notes :global(ol) {
		margin: 0 0 12px;
	}

	.notes :global(ul),
	.notes :global(ol) {
		padding-left: 24px;
	}

	.notes :global(li) {
		margin-bottom: 8px;
	}

	/* the inline hyperlink button of the page: the plate hugs the word and takes no room; no glyph
	   here, every link of the notes leaves for github and a glyph after each #N would only be noise */
	.notes :global(a) {
		margin: 0 -4px;
		padding: 2px 4px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-accent-text-primary);
		text-decoration: none;
	}

	.notes :global(a:hover) {
		background: var(--fds-subtle-fill-secondary);
	}

	.notes :global(a:active) {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-accent-text-secondary);
	}

	.notes :global(code),
	.notes :global(tt) {
		padding: 1px 5px;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		font-family: 'Cascadia Mono', Consolas, monospace;
		font-size: 0.9em;
	}

	/* the version range of the full changelog is set in code, but inside a link it is the link */
	.notes :global(a tt),
	.notes :global(a code) {
		padding: 0;
		background: none;
	}

	.notes :global(img) {
		max-width: 100%;
		height: auto;
		border-radius: var(--fds-overlay-corner-radius);
	}

	/* the alerts of github markdown, drawn as a winui infobar */
	.notes :global(.markdown-alert) {
		margin: 0 0 16px;
		padding: 12px 16px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-system-background-attention);
	}

	.notes :global(.markdown-alert p:last-child) {
		margin-bottom: 0;
	}

	.notes :global(.markdown-alert-title) {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 4px;
		font-weight: 600;
	}

	.notes :global(.markdown-alert-title svg) {
		width: 16px;
		height: 16px;
		fill: var(--fds-system-attention);
	}

	.notes :global(.markdown-alert-tip) {
		background: var(--fds-system-background-success);
	}

	.notes :global(.markdown-alert-tip .markdown-alert-title svg) {
		fill: var(--fds-system-success);
	}

	.notes :global(.markdown-alert-warning) {
		background: var(--fds-system-background-caution);
	}

	.notes :global(.markdown-alert-warning .markdown-alert-title svg) {
		fill: var(--fds-system-caution);
	}

	.notes :global(.markdown-alert-caution) {
		background: var(--fds-system-background-critical);
	}

	.notes :global(.markdown-alert-caution .markdown-alert-title svg) {
		fill: var(--fds-system-critical);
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

	/* === the releases around this one === */

	.pager {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		margin-top: 48px;
	}

	/* a card each, the whole of it leads on, like the posts on the blog page */
	.step {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.step:hover {
		background: var(--fds-card-background-secondary);
	}

	.step > span {
		display: grid;
		flex: 1;
	}

	.newer {
		grid-column: 2;
		text-align: right;
	}

	.step :global(svg) {
		flex: none;
		width: 20px;
		height: 20px;
		color: var(--fds-text-tertiary);
	}

	.step:hover :global(svg) {
		color: var(--fds-accent-text-primary);
	}

	.step strong {
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	/* below that the post takes the whole width; the pager at its foot still leads on */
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
