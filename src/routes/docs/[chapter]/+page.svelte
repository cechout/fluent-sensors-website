<script lang="ts">
	import ChapterPage from '#lib/components/ChapterPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<ChapterPage slug={data.slug} chapter={data.chapter} />
