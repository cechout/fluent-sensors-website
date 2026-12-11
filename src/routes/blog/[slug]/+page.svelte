<script lang="ts">
	// one post of the blog, written by hand in markdown: the picture on top, then the text
	import Crumbs from '#lib/components/Crumbs.svelte';
	import Pager from '#lib/components/Pager.svelte';
	import Prose from '#lib/components/Prose.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let post = $derived(data.post);
	let date = $derived(
		new Date(post.date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
	);
</script>

<svelte:head>
	<title>{post.title}: Fluent Sensors</title>
	<meta name="description" content={post.description} />
</svelte:head>

<main class="post">
	<Crumbs parent={{ label: 'Blog', href: '/blog/' }} title={post.title} />
	<p class="meta">
		{date}{#if post.draft}&nbsp;· Draft, shown in the dev server only{/if}
	</p>

	{#if post.picture}
		<img class="picture" src={post.picture} alt="" />
	{/if}

	<Prose html={post.html} />

	<Pager
		label="Other posts"
		before={data.older
			? { href: `/blog/${data.older.slug}/`, caption: 'Older post', label: data.older.title }
			: null}
		after={data.newer
			? { href: `/blog/${data.newer.slug}/`, caption: 'Newer post', label: data.newer.title }
			: null}
	/>
</main>

<style>
	/* the width an answer in the questions section reads at */
	.post {
		max-width: 760px;
		margin: 0 auto;
		padding: 64px 24px 96px;
	}

	.meta {
		margin: 8px 0 0;
		color: var(--fds-text-tertiary);
	}

	/* in the shape it was made in, 16:9 or 4:3 */
	.picture {
		display: block;
		width: 100%;
		height: auto;
		margin-top: 32px;
		border-radius: var(--fds-overlay-corner-radius);
	}

	@media (max-width: 600px) {
		.post {
			padding: 40px 16px 64px;
		}
	}
</style>
