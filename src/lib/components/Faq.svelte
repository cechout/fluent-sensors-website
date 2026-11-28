<script lang="ts">
	// common questions, one expander each
	import { Expander } from 'fluent-svelte';

	const Questions = [
		{
			question: 'Why does Fluent Sensors need administrator rights?',
			answer: 'Many sensors are read straight from the hardware by LibreHardwareMonitor, the library underneath, and Windows allows that only to programs running as administrator.'
		},
		{
			question: 'What is PawnIO, and do I need it?',
			answer: 'PawnIO is the driver LibreHardwareMonitor uses for CPU temperature and power, motherboard sensors and memory timings. It is installed separately, from pawnio.eu. Without it those readings stay empty; GPU, storage, network and memory work either way. The start page of the app shows whether it is installed.'
		},
		{
			question: 'Which hardware is supported?',
			answer: 'Whatever LibreHardwareMonitor supports: current Intel and AMD processors, NVIDIA, AMD and Intel graphics, memory, drives, network adapters, batteries and many motherboard sensor chips. Windows adds the display and the Wi-Fi signal.'
		},
		{
			question: 'Store, installer or portable?',
			answer: 'Same app in all three. The Store version updates through the Store, runs on Windows 11 and is the only one with the Widgets board widget. The installer and the portable zip update themselves from inside the app and also run on Windows 10.'
		},
		{
			question: 'Is it free?',
			answer: 'Yes. Fluent Sensors is free and open source, under the MIT license.'
		}
	];
</script>

<section class="faq" id="faq" aria-labelledby="faq-title">
	<h2 id="faq-title">Questions</h2>
	<div class="list">
		{#each Questions as item (item.question)}
			<Expander>
				{item.question}
				<svelte:fragment slot="content">{item.answer}</svelte:fragment>
			</Expander>
		{/each}
	</div>
</section>

<style>
	.faq {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	h2 {
		margin: 0 0 24px;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-title-font-size);
		font-weight: 600;
		line-height: 36px;
	}

	.list {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	@media (max-width: 600px) {
		.faq {
			padding: 64px 16px 0;
		}
	}
</style>
