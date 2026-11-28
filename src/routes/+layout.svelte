<script lang="ts">
	import 'fluent-svelte/theme.css';
	import favicon from '#lib/assets/icon.png';
	import '#lib/styles/tokens.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
