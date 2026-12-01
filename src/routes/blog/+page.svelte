<script lang="ts">
	// every release of the app as a post, newest first: the newest across the page, the others as cards
	// or on one line, which is a design variant
	import IconSmallChevron from '~icons/fluent/chevron-right-16-regular';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';
	import Banner from '#lib/components/Banner.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import { releasePath, releasePicturePath } from '#lib/releases.ts';
	import { variants } from '#lib/variants.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let newest = $derived(data.posts[0]);
	let older = $derived(data.posts.slice(1));

	function longDate(iso: string) {
		return new Date(iso).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
	}
</script>

<svelte:head>
	<title>Blog: Fluent Sensors</title>
	<meta
		name="description"
		content="Every release of Fluent Sensors with its notes: what is new, what was fixed and what changed."
	/>
</svelte:head>

<main class="blog">
	<SectionHeader tag="Blog" title="What is new." id="blog-title" heading="h1">
		Every release of Fluent Sensors with its notes, the newest first.
	</SectionHeader>

	{#if newest}
		<!--  the newest release across the full width, its banner on top  -->
		<a class="post newest" href={releasePath(newest.version)}>
			{#if newest.banner}
				<Banner
					src={releasePicturePath(newest.version, 0)}
					width={newest.banner.width}
					height={newest.banner.height}
					tall="21 / 9"
				/>
			{/if}
			<div class="post-text">
				<span class="sub">Latest release · {longDate(newest.publishedAt)}</span>
				<div class="title-row">
					<h2>Fluent Sensors {newest.version}</h2>
					<IconChevron />
				</div>
				<p class="intro">{newest.intro}</p>
			</div>
		</a>
	{:else}
		<p class="empty">
			The releases are read from GitHub while the site is built, and that did not work this
			time.
		</p>
	{/if}

	{#if variants.blogList === 'line'}
		<!--  the others as stops on one line, the way the download section shows them  -->
		<ol class="line">
			{#each older as post (post.version)}
				<li>
					<a href={releasePath(post.version)}>
						<span class="dot" aria-hidden="true"></span>
						<span>
							{post.version}{#if post.subtitle}<span class="sub">
									· {post.subtitle}
								</span>{/if}
						</span>
						<span class="leader" aria-hidden="true"></span>
						<span class="sub">{longDate(post.publishedAt)}</span>
						<IconSmallChevron />
					</a>
				</li>
			{/each}
		</ol>
	{:else}
		<ul class="cards" class:tall={variants.bannerShape !== 'flat'}>
			{#each older as post (post.version)}
				<li>
					<a class="post" href={releasePath(post.version)}>
						{#if post.banner}
							<Banner
								src={releasePicturePath(post.version, 0)}
								width={post.banner.width}
								height={post.banner.height}
								tall="16 / 9"
								lazy
							/>
						{:else}
							<!--  the releases before 1.0.0 and 1.1.1 have no banner; the version stands in for it  -->
							<span class="blank" aria-hidden="true">{post.version}</span>
						{/if}
						<div class="post-text">
							<span class="sub">{longDate(post.publishedAt)}</span>
							<div class="title-row">
								<h2>Fluent Sensors {post.version}</h2>
								<IconSmallChevron />
							</div>
							<p class="intro">{post.intro}</p>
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

	/* where a release has no banner, a plate of the same shape holds the version */
	.blank {
		display: grid;
		aspect-ratio: 43 / 10;
		place-items: center;
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-text-tertiary);
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
	}

	.tall .blank {
		aspect-ratio: 16 / 9;
	}

	.post-text {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 4px;
		padding: 16px 20px 20px;
	}

	.title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	h2 {
		margin: 0;
		font-size: var(--fds-body-large-font-size);
		font-weight: 600;
		line-height: 24px;
	}

	.title-row :global(svg) {
		flex: none;
		width: 16px;
		height: 16px;
		color: var(--fds-text-tertiary);
	}

	.post:hover .title-row :global(svg) {
		color: var(--fds-accent-text-primary);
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

	/* the newest one larger: the title in the title size, the intro in full */
	.newest {
		margin-bottom: 12px;
	}

	.newest .post-text {
		padding: 20px 24px 24px;
	}

	.newest h2 {
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		line-height: 36px;
	}

	.newest .title-row :global(svg) {
		width: 20px;
		height: 20px;
	}

	.newest .intro {
		display: block;
		-webkit-line-clamp: none;
		line-clamp: none;
		font-size: var(--fds-body-large-font-size);
		line-height: 26px;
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

	/* === the others on one line === */

	/* in a card, like the release card of the download section */
	.line {
		margin: 0;
		padding: 12px 20px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
		list-style: none;
	}

	.line li {
		position: relative;
	}

	/* the line runs from the first dot to a little past the last, whatever the rows measure */
	.line li::before {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 4px;
		width: 1px;
		background: var(--fds-divider-stroke-default);
		content: '';
	}

	.line li:first-child::before {
		top: 50%;
	}

	.line li:last-child::before {
		bottom: calc(50% - 10px);
	}

	.line a {
		display: grid;
		grid-template-columns: 9px auto 1fr auto 16px;
		align-items: center;
		gap: 10px;
		margin: 0 -12px;
		padding: 9px 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.line a:hover {
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-accent-text-primary);
	}

	.line a:active {
		background: var(--fds-subtle-fill-tertiary);
	}

	.line a :global(svg) {
		width: 16px;
		height: 16px;
		color: var(--fds-text-tertiary);
	}

	.line a:hover :global(svg) {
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

	.line a:hover .dot {
		background: var(--fds-accent-default);
	}

	.leader {
		align-self: center;
		height: 1px;
		background: repeating-linear-gradient(
			to right,
			var(--fds-text-tertiary) 0 1px,
			transparent 1px 4px
		);
	}

	@media (max-width: 900px) {
		.cards {
			grid-template-columns: repeat(2, 1fr);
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
