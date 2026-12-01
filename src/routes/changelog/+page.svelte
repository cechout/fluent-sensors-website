<script lang="ts">
	// the changelog opens on the newest release
	import ReleasePage from '#lib/components/ReleasePage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#if data.page}
	<ReleasePage {...data.page} canonical />
{:else}
	<main class="empty">
		<p>
			The releases are read from GitHub while the site is built, and that did not work this
			time.
		</p>
	</main>
{/if}

<style>
	.empty {
		max-width: 760px;
		margin: 0 auto;
		padding: 96px 24px;
		color: var(--fds-text-secondary);
		text-align: center;
	}
</style>
