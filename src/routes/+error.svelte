<script lang="ts">
	// the page behind an address that was never built, and the page a load throws to
	// github pages serves this as 404.html, so a mistyped url and a chapter that is listed but not
	// written both land here, which is right: to whoever typed it they are the same thing
	import { page } from '$app/state';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import Meta from '#lib/components/Meta.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';

	let missing = $derived(page.status === 404);

	//  the message of an error thrown on purpose names what was looked for, which is worth showing
	//  anything else carries a message written for us, so the page says its own sentence instead
	let said = $derived(page.error?.message ?? '');
	let own = $derived(missing && said && !said.toLowerCase().startsWith('not found'));
</script>

<Meta
	title={missing ? 'Page not found: Fluent Sensors' : 'Something went wrong: Fluent Sensors'}
	description="The address is not part of this site."
	canonical={null}
/>

<main class="error">
	<SectionHeader
		tag={String(page.status)}
		title={missing ? 'This page does not exist.' : 'Something went wrong.'}
		id="error-title"
		heading="h1"
	>
		{#if own}
			{said}
		{:else if missing}
			The address you tried is not part of this site. It may have moved since the link was
			written, or it was never here.
		{:else}
			The page could not be built. Trying again often works; if it does not, the issues of the
			repository are the place for it.
		{/if}
	</SectionHeader>

	<div class="ways">
		<LinkButton href="/">To the start page</LinkButton>
		<LinkButton href="/docs/">To the documentation</LinkButton>
	</div>
</main>

<style>
	/*  the page is short, so it sits in the upper half rather than floating in the middle of nothing  */
	.error {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 160px;
	}

	/*  a link pulls itself back by 12 for a left edge; the padding gives that back, so the pair stands on
	    the middle of the headline  */
	.ways {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 32px;
		padding-left: 12px;
	}

	@media (width <= 720px) {
		.error {
			padding: 64px 16px 120px;
		}
	}
</style>
