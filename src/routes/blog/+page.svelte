<script lang="ts">
	// the posts written by hand, newest first: the newest one large, the others as cards; how the large
	// one is laid out is a design variant
	// the releases are not here, each has its page in the changelog
	import IconChevron from '~icons/fluent/chevron-right-16-regular';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import { variants } from '#lib/variants.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let lead = $derived(data.posts[0]);
	let rest = $derived(data.posts.slice(1));

	function longDate(day: string) {
		return new Date(day).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
	}
</script>

<svelte:head>
	<title>Blog: Fluent Sensors</title>
	<meta
		name="description"
		content="Notes from the developer of Fluent Sensors: how the app came to be, why it exists and where it is going."
	/>
</svelte:head>

<main class="blog">
	<SectionHeader tag="Blog" title="Notes from the developer." id="blog-title" heading="h1">
		How Fluent Sensors came to be, why it exists and where it is going. What changed in each
		version is in the <LinkButton href="/changelog/" inline>changelog</LinkButton>.
	</SectionHeader>

	{#if lead}
		<a class="post lead lead-{variants.blogLead}" href="/blog/{lead.slug}/">
			{#if lead.picture}
				<img class="picture" src={lead.picture} alt="" />
			{/if}
			<div class="post-text">
				<span class="sub">
					{longDate(lead.date)}{#if lead.draft}&nbsp;· Draft{/if}
				</span>
				<h2>{lead.title}</h2>
				<p class="intro">{lead.description}</p>
				<span class="read">Read the post <IconChevron /></span>
			</div>
		</a>
	{:else}
		<p class="empty">No post yet; the first one is on its way.</p>
	{/if}

	{#if rest.length}
		<ul class="cards">
			{#each rest as post (post.slug)}
				<li>
					<a class="post" href="/blog/{post.slug}/">
						{#if post.picture}
							<img class="picture" src={post.picture} alt="" loading="lazy" />
						{:else}
							<span class="picture blank" aria-hidden="true"></span>
						{/if}
						<div class="post-text">
							<span class="sub">
								{longDate(post.date)}{#if post.draft}&nbsp;· Draft{/if}
							</span>
							<h2>{post.title}</h2>
							<p class="intro">{post.description}</p>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	.blog {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px;
	}

	.sub {
		color: var(--fds-text-tertiary);
	}

	.empty {
		color: var(--fds-text-secondary);
		text-align: center;
	}

	/* === a post as a card === */

	/* the whole card leads to the post, a flat button the size of the card */
	.post {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.post:hover {
		background: var(--fds-card-background-secondary);
	}

	/* the pictures are 16:9 or 4:3; a card shows every one at 16:9, so the cards of a row match */
	.picture {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}

	.blank {
		background: var(--fds-subtle-fill-secondary);
	}

	.post-text {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 4px;
		padding: 16px 20px 20px;
	}

	h2 {
		margin: 0;
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	/* three lines at most in a card; the post has the rest */
	.intro {
		display: -webkit-box;
		margin: 0;
		overflow: hidden;
		color: var(--fds-text-secondary);
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
	}

	/* === the newest === */

	/* the title in the title size, the description in full, and a line that says where the card goes */
	.lead {
		margin-bottom: 12px;
	}

	.lead .post-text {
		justify-content: center;
		padding: 24px 28px 28px;
	}

	.lead h2 {
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		line-height: 36px;
	}

	.lead .intro {
		display: block;
		font-size: var(--fds-body-large-font-size);
		line-height: 26px;
		-webkit-line-clamp: none;
		line-clamp: none;
	}

	/* the words of a link button inside the card, which is the link itself */
	.read {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-top: 12px;
		color: var(--fds-accent-text-primary);
		font-weight: 600;
	}

	.read :global(svg) {
		width: 16px;
		height: 16px;
	}

	/* the picture beside the text, the way fluentflyout opens its blog */
	.lead-side {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.lead-side .picture {
		order: 2;
		height: 100%;
		aspect-ratio: auto;
	}

	/* the picture over the text, in the shape it was made in */
	.lead-top .picture {
		aspect-ratio: auto;
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* the card fills its cell, so all cards of a row end on one line */
	.cards li {
		display: flex;
	}

	.cards .post {
		flex: 1;
	}

	@media (max-width: 900px) {
		.cards {
			grid-template-columns: repeat(2, 1fr);
		}

		.lead-side {
			grid-template-columns: 1fr;
		}

		.lead-side .picture {
			order: 0;
			height: auto;
		}
	}

	@media (max-width: 600px) {
		.blog {
			padding: 64px 16px;
		}

		.cards {
			grid-template-columns: 1fr;
		}
	}
</style>
