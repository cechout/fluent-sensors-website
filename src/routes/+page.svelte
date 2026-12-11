<script lang="ts">
	// placeholder start page: the fluent-svelte controls the one-pager builds on, until the hero lands
	import { Button, Expander, InfoBar, ListItem, ToggleSwitch } from 'fluent-svelte';

	let clicks = $state(0);
	let colorBySensorType = $state(false);
	let selectedSensor = $state('package');

	const sensors = [
		{ id: 'package', name: 'CPU Package' },
		{ id: 'core-max', name: 'Core Max' },
		{ id: 'core-average', name: 'Core Average' }
	];
</script>

<svelte:head>
	<title>Fluent Sensors</title>
</svelte:head>

<main>
	<h1>Fluent Sensors</h1>
	<p>Hardware sensors in a native Windows 11 interface. The website is being built.</p>

	<InfoBar
		title="Work in progress"
		message="These are the Fluent controls the page will be built from."
	/>

	<!--  buttons  -->
	<div class="row">
		<Button variant="accent" onclick={() => clicks++}>Accent button</Button>
		<Button onclick={() => clicks++}>Standard button</Button>
		<span>clicked {clicks} times</span>
	</div>

	<!--  toggle switch  -->
	<div class="row">
		<ToggleSwitch bind:checked={colorBySensorType}>Color by sensor type</ToggleSwitch>
		<span>{colorBySensorType ? 'on' : 'off'}</span>
	</div>

	<!--  expander, the shape of the faq  -->
	<Expander>
		What will this page show?
		<svelte:fragment slot="content">
			The app itself, what it can do, the downloads, and a blog built from the releases.
		</svelte:fragment>
	</Expander>

	<!--  sensor list  -->
	<div class="list">
		{#each sensors as sensor (sensor.id)}
			<ListItem
				selected={selectedSensor === sensor.id}
				onclick={() => (selectedSensor = sensor.id)}
			>
				{sensor.name}
			</ListItem>
		{/each}
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 16px;
		max-width: 640px;
		margin: 0 auto;
		padding: 48px 16px;
	}

	h1 {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-large-font-size);
		font-weight: 600;
		line-height: normal;
	}

	p {
		margin: 0;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.list {
		display: flex;
		flex-direction: column;
		max-width: 320px;
	}
</style>
