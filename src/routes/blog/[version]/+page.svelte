<script lang="ts">
	// one release on a page of its own: the notes the way github renders them, under the banner, and the
	// way to the release before and after it
	import IconBack from '~icons/fluent/chevron-left-20-regular';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';
	import LinkButton from '#lib/components/LinkButton.svelte';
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
</script>

<svelte:head>
	<title>Fluent Sensors {note.version}: release notes</title>
	<meta name="description" content={note.intro} />
</svelte:head>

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
		<img
			class="banner"
			src={releasePicturePath(note.version, 0)}
			width={note.banner.width}
			height={note.banner.height}
			alt=""
		/>
	{/if}

	<!--  the notes as github renders them, with the pictures swapped for the copies of this site  -->
	<div class="notes">
		{@html note.html}
	</div>

	<div class="source">
		<LinkButton href={note.url}>Downloads and files on GitHub</LinkButton>
	</div>

	<nav class="pager" aria-label="Other releases">
		{#if data.older}
			<a class="step" href={releasePath(data.older)}>
				<IconBack />
				<span><span class="sub">Release before</span><strong>{data.older}</strong></span>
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

<style>
	/* the width an answer in the questions section reads at */
	.post {
		max-width: 760px;
		margin: 0 auto;
		padding: 64px 24px 96px;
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
		display: block;
		width: 100%;
		height: auto;
		margin-top: 32px;
		border-radius: var(--fds-overlay-corner-radius);
	}

	/* === the notes === */

	/* the html comes from github, so every rule reaches into it with :global */
	.notes {
		margin-top: 32px;
		line-height: 22px;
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

	.source {
		margin-top: 24px;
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

	.sub {
		color: var(--fds-text-tertiary);
	}

	.step strong {
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	@media (max-width: 600px) {
		.post {
			padding: 40px 16px 64px;
		}
	}
</style>
