<script lang="ts">
	import { dev } from '$app/env';
	import 'fluent-svelte/theme.css';
	import favicon from '#lib/assets/icon.png';
	import Footer from '#lib/components/Footer.svelte';
	import NavBar from '#lib/components/NavBar.svelte';
	import VariantPicker from '#lib/components/VariantPicker.svelte';
	import '#lib/fluent/theme.css';
	import '#lib/styles/tokens.css';
	import { variants } from '#lib/variants.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// --- revisit: design variants ---
	// the size of the running text is compared on the whole page at once, so the pick sits on the root
	$effect(() => {
		document.documentElement.dataset.text = variants.textSize;
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<NavBar />
{@render children()}
<Footer />

{#if dev}
	<VariantPicker />
{/if}
