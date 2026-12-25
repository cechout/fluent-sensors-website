<script lang="ts">
	// a block of code in a chapter: a command to run, a tree of folders, a file to copy
	// it is a block of its own rather than markup inside the text, because the two things a reader wants
	// to do with code are to take it and to read all of it, and both need a button
	import IconCheck from '~icons/fluent/checkmark-16-regular';
	import IconCopy from '~icons/fluent/copy-16-regular';
	import IconWrap from '~icons/fluent/text-wrap-16-regular';

	interface Props {
		text: string;
		language?: string; // what the fence named, empty for a plain block
	}

	let { text, language }: Props = $props();

	//  a block you are meant to take rather than read wraps on its own: a command that runs off the edge
	//  cannot be read before it is pasted, and it is pasted as one line either way
	const Commands = [
		'bash',
		'bat',
		'cmd',
		'console',
		'powershell',
		'pwsh',
		'sh',
		'shell',
		'terminal',
		'zsh'
	];

	//  the padding of the block, and what a command keeps free on the right for the copy button
	const Inset = 14;
	const CopyInset = 44;

	let box: HTMLPreElement | undefined = $state();
	let copied = $state(false);
	//  what the reader decided for this block, and until they do, what the block is: everything that is
	//  not a command keeps its own line breaks, since a tree of folders that wraps is no longer a tree
	let chosen: boolean | undefined = $state(undefined);
	let command = $derived(Commands.includes(language ?? ''));
	let wrapping = $derived(chosen ?? command);
	let long = $state(false); // the wrap button is there only for a block that has something to wrap

	let timer: ReturnType<typeof setTimeout>;

	$effect(() => {
		//  the width the block would have on one line is the one that decides, and a block that is
		//  already wrapping has none, so it is measured as though it never wrapped
		const measure = () => {
			const code = box?.firstElementChild;
			if (!box || !code) return;
			const own = box.style.whiteSpace;
			box.style.whiteSpace = 'pre';
			const width =
				Inset + code.getBoundingClientRect().width + (command ? CopyInset : Inset);
			long = width > box.clientWidth + 1;
			box.style.whiteSpace = own;
		};
		measure();
		window.addEventListener('resize', measure);
		return () => {
			window.removeEventListener('resize', measure);
			clearTimeout(timer);
		};
	});

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			return; //  a browser that refuses the clipboard says nothing, rather than a tick that lies
		}
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 1600);
	}
</script>

<div class="block">
	<pre
		bind:this={box}
		class:command
		class:long
		class:wrapping
		data-language={language || null}><code>{text}</code></pre>

	<!--  over the top right corner, on the colour the block is drawn in, so a long line passes behind  -->
	<div class="tools">
		{#if long}
			<button
				class="tool"
				class:on={wrapping}
				type="button"
				aria-pressed={wrapping}
				aria-label="Wrap the long lines"
				title="Wrap the long lines"
				onclick={() => (chosen = !wrapping)}
			>
				<IconWrap />
			</button>
		{/if}

		<button
			class="tool"
			type="button"
			aria-label={copied ? 'Copied' : 'Copy'}
			title={copied ? 'Copied' : 'Copy'}
			onclick={copy}
		>
			{#if copied}
				<IconCheck class="done" />
			{:else}
				<IconCopy />
			{/if}
		</button>
	</div>
</div>

<style>
	.block {
		position: relative;
		margin: 0 0 20px;
	}

	/*  a block keeps its line breaks and scrolls sideways; a command that wraps is a command that
	    cannot be copied, which is what the wrap button is there to decide  */
	pre {
		overflow-x: auto;
		margin: 0;
		padding: 12px 14px;
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		font-family: 'Cascadia Mono', Consolas, monospace;
		font-size: 13px;
		line-height: 20px;
	}

	/*  a command stays clear of the buttons, one of them or both, so its end is never behind them  */
	pre.command {
		padding-right: 44px;
	}

	pre.command.long {
		padding-right: 74px;
	}

	pre.wrapping {
		overflow-x: hidden;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.tools {
		position: absolute;
		top: 6px;
		right: 6px;
		display: flex;
		gap: 2px;
		padding: 2px;
		border-radius: var(--fds-control-corner-radius);
		/*  the fill of the block over the colour of the page, which is exactly what the block looks
		    like, so the strip is invisible until a line runs under it  */
		background:
			linear-gradient(var(--fds-subtle-fill-secondary), var(--fds-subtle-fill-secondary)),
			var(--fds-solid-background-base);
	}

	/*  the subtle button of the app: no plate until it is pointed at  */
	.tool {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border: none;
		border-radius: var(--fds-control-corner-radius);
		background: none;
		color: var(--fds-text-secondary);
		font-size: 16px;
		cursor: pointer;
	}

	.tool:hover {
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-text-primary);
	}

	.tool:active {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-text-secondary);
	}

	/*  a toggle that is on carries the accent, the way a checked button does in the app  */
	.tool.on,
	.tool.on:hover {
		background: var(--fds-accent-default);
		color: var(--fds-text-on-accent-primary);
	}

	.tool.on:active {
		background: var(--fds-accent-secondary);
	}

	/*  the tick that says it is in the clipboard  */
	.tool :global(.done) {
		color: var(--fds-accent-text-primary);
	}
</style>
