<script lang="ts">
	// what a page says about itself: its title, the sentence a search result shows, the address it wants
	// to be found under, and what a link to it unfolds into in a chat window or a timeline
	// every page sets this once instead of writing the same six tags by hand
	import { page } from '$app/state';
	import icon from '#lib/assets/icon.png';
	import { SiteName, url } from '#lib/site.ts';

	interface Props {
		title: string; // the whole title, as the tab should read it
		description: string;
		canonical?: string | null; // a path, when the page should be found under a different address
		// than this one, and null where the page is not an address at all
	}

	let { title, description, canonical }: Props = $props();

	let address = $derived(canonical === null ? null : url(canonical ?? page.url.pathname));

	//  the app icon until there is a picture made for sharing; square, which is what a summary card
	//  expects, so a link unfolds with the mark rather than with nothing
	const picture = url(icon);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />

	{#if address}
		<link rel="canonical" href={address} />
		<meta property="og:url" content={address} />
	{:else}
		<!--  github pages hands out 404.html under its own address with a 200, so the page that stands
		      for every address that does not exist says plainly that it is not one  -->
		<meta name="robots" content="noindex" />
	{/if}

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SiteName} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={picture} />
	<meta name="twitter:card" content="summary" />
</svelte:head>
