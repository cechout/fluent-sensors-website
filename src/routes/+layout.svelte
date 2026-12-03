<script lang="ts">
	import { dev } from '$app/env';
	import 'fluent-svelte/theme.css';
	import favicon from '#lib/assets/icon.png';
	import Footer from '#lib/components/Footer.svelte';
	import NavBar from '#lib/components/NavBar.svelte';
	import VariantPicker from '#lib/components/VariantPicker.svelte';
	import '#lib/fluent/theme.css';
	import '#lib/styles/tokens.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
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
