<script lang="ts">
	// the page the microsoft store listing of the app points at, which is why its address stays put
	import Meta from '#lib/components/Meta.svelte';
	import Prose from '#lib/components/Prose.svelte';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let day = $derived(
		new Date(data.updated).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
	);
</script>

<Meta
	title="Privacy: Fluent Sensors"
	description="What Fluent Sensors stores, when it goes online and what it sends. No account, no telemetry, no analytics, and the same for this website."
/>

<main class="privacy">
	<SectionHeader
		tag="Privacy"
		title="What is collected, and what is not."
		id="privacy-title"
		heading="h1"
	>
		Fluent Sensors reads the sensors in your own machine and shows them. There is no account, no
		sign-in, no telemetry and no analytics, and your readings stay where they are. This page
		covers the app and this website, and says exactly when either of them goes online.
	</SectionHeader>

	<p class="updated">Last updated on {day}</p>

	<Prose html={data.html} />
</main>

<style>
	.privacy {
		max-width: 760px;
		margin: 0 auto;
		padding: 96px 24px 160px;
	}

	.updated {
		margin: 24px 0 0;
		color: var(--fds-text-secondary);
		font-size: 14px;
		line-height: var(--text-card-line);
	}

	@media (width <= 720px) {
		.privacy {
			padding: 64px 16px 120px;
		}
	}
</style>
