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
	<!--  each section on its strip; the hues color the glows of that background variant  -->
	<SectionZone hue="#44b248"><FeatureTiles /></SectionZone>
	<SectionZone hue="#d13654" alternate><GetInvolved facts={data.facts} /></SectionZone>
	<SectionZone hue="#0078d4"><Download release={data.release} /></SectionZone>
	<SectionZone hue="#ba93fb" alternate><Faq /></SectionZone>
</main>
