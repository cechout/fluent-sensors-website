<script lang="ts">
	// a floating panel to switch between the design variants of the page; the layout shows it in the dev
	// server only
	import { onMount } from 'svelte';
	import IconOptions from '~icons/fluent/options-24-regular';
	import IconDismiss from '~icons/fluent/dismiss-20-regular';
	import { VariantGroups, pickVariant, restoreVariants, variants } from '#lib/variants.svelte.ts';

	let open = $state(false);

	onMount(restoreVariants);

	const letter = (index: number) => String.fromCharCode(65 + index);
</script>

<div class="picker" class:open>
	{#if open}
		<div class="panel" role="dialog" aria-label="Design variants">
			<header>
				<span>Design variants</span>
				<button class="close" aria-label="Close" onclick={() => (open = false)}>
					<IconDismiss />
				</button>
			</header>

			{#each VariantGroups as group (group.key)}
				<fieldset>
					<legend>{group.label}</legend>
					{#each group.options as [id, label], index (id)}
						<button
							class="option"
							class:selected={variants[group.key] === id}
							aria-pressed={variants[group.key] === id}
							onclick={() => pickVariant(group.key, id)}
						>
							<span class="letter">{letter(index)}</span>{label}
						</button>
					{/each}
				</fieldset>
			{/each}
		</div>
	{/if}

	<button
		class="toggle"
		aria-label="Design variants"
		title="Design variants"
		onclick={() => (open = !open)}
	>
		<IconOptions />
	</button>
</div>

<style>
	.picker {
		position: fixed;
		bottom: 16px;
		left: 16px;
		z-index: 100;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}

	.toggle {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border: 1px solid var(--fds-surface-stroke-default);
		border-radius: 50%;
		background: var(--fds-solid-background-quarternary);
		box-shadow: var(--fds-flyout-shadow);
		color: var(--fds-text-primary);
		cursor: pointer;
	}

	.toggle :global(svg) {
		width: 20px;
		height: 20px;
	}

	/* --- panel --- */

	.panel {
		width: 300px;
		max-height: calc(100vh - 100px);
		overflow-y: auto;
		padding: 4px 12px 12px;
		box-sizing: border-box;
		border: 1px solid var(--fds-surface-stroke-flyout);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-solid-background-quarternary);
		box-shadow: var(--fds-flyout-shadow);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 0 4px;
		font-weight: 600;
	}

	.close {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: none;
		color: var(--fds-text-secondary);
		cursor: pointer;
	}

	.close:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	fieldset {
		margin: 8px 0 0;
		padding: 0;
		border: none;
	}

	legend {
		padding: 0 0 4px;
		color: var(--fds-text-secondary);
		font-size: var(--fds-caption-font-size);
	}

	.option {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 5px 8px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: none;
		color: var(--fds-text-primary);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.option:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.option.selected {
		background: var(--fds-subtle-fill-secondary);
		font-weight: 600;
	}

	.letter {
		display: grid;
		flex: none;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-text-secondary);
		font-size: var(--fds-caption-font-size);
		font-weight: 600;
	}

	.selected .letter {
		background: var(--fds-accent-default);
		color: var(--fds-text-on-accent-primary);
	}
</style>
