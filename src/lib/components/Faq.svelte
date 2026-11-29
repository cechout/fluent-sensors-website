<script lang="ts">
	// common questions, one expander each; the list is narrow or in two columns, a design variant
	import { Expander } from 'fluent-svelte';
	import IconQuestions from '~icons/fluent/chat-bubbles-question-24-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import { variants } from '#lib/variants.svelte.ts';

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
	<SectionHeader tag="Questions" title="Before you install." id="faq-title" icon={IconQuestions}>
		Why the app runs as administrator, what PawnIO is, and which download to pick.
	</SectionHeader>
	<div class="list {variants.faqLayout}">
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

	.list {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	/* one column, held at a width that still reads as a line of text */
	.narrow {
		max-width: 760px;
		margin: 0 auto;
	}

	/* two columns from the width where a column is still wide enough for an answer; an open expander
	   grows into the space of its own row, the other column keeps its place */
	@media (min-width: 900px) {
		.columns {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			align-items: start;
			gap: 4px 12px;
		}
	}

	@media (max-width: 600px) {
		.faq {
			padding: 64px 16px 0;
		}
	}
</style>
