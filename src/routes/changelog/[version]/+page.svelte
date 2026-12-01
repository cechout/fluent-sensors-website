<script lang="ts">
	import ReleasePage from '#lib/components/ReleasePage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<ReleasePage {...data} />
