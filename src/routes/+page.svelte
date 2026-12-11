<script lang="ts">
	// the one-pager: the app on a desktop, features, community, download, questions
	import Download from '#lib/components/Download.svelte';
	import Faq from '#lib/components/Faq.svelte';
	import FeatureTiles from '#lib/components/FeatureTiles.svelte';
	import GetInvolved from '#lib/components/GetInvolved.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import SectionZone from '#lib/components/SectionZone.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Fluent Sensors: hardware sensors in a native Windows 11 app</title>
	<meta
		name="description"
		content="Temperatures, loads, clocks and power of every part of your PC, in a sensor list, live graphs, desktop widgets and your taskbar. Free and open source."
	/>
</svelte:head>

<main>
	<Hero release={data.release} facts={data.facts} />
	<!--  each section on its own strip  -->
	<SectionZone><FeatureTiles /></SectionZone>
	<SectionZone alternate><GetInvolved facts={data.facts} /></SectionZone>
	<SectionZone><Download release={data.release} history={data.history} /></SectionZone>
	<SectionZone alternate><Faq /></SectionZone>
</main>
