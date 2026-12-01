<script lang="ts">
	// running text that arrives as html, from github for the changelog or from markdown for the blog, set
	// in the type of this site
	interface Props {
		html: string;
	}

	let { html }: Props = $props();
</script>

<div class="prose">
	{@html html}
</div>

<style>
	/* the html comes from outside the component, so every rule reaches into it with :global */
	.prose {
		margin-top: 32px;
		line-height: 1.6;
	}

	/* the first paragraph is the intro of the release or the post and reads as the lead of the page */
	.prose > :global(p:first-child) {
		color: var(--fds-text-secondary);
		font-size: var(--fds-body-large-font-size);
		line-height: 28px;
	}

	.prose :global(h2),
	.prose :global(h3) {
		margin: 32px 0 12px;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		font-weight: 600;
		line-height: 28px;
	}

	.prose :global(p),
	.prose :global(ul),
	.prose :global(ol) {
		margin: 0 0 12px;
	}

	.prose :global(ul),
	.prose :global(ol) {
		padding-left: 24px;
	}

	.prose :global(li) {
		margin-bottom: 8px;
	}

	/* the inline hyperlink button of the page: the plate hugs the word and takes no room; no glyph
	   in running text: in the release notes nearly every line links to github, and a glyph after each
	   #N would only be noise */
	.prose :global(a) {
		margin: 0 -4px;
		padding: 2px 4px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-accent-text-primary);
		text-decoration: none;
	}

	.prose :global(a:hover) {
		background: var(--fds-subtle-fill-secondary);
	}

	.prose :global(a:active) {
		background: var(--fds-subtle-fill-tertiary);
		color: var(--fds-accent-text-secondary);
	}

	.prose :global(code),
	.prose :global(tt) {
		padding: 1px 5px;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		font-family: 'Cascadia Mono', Consolas, monospace;
		font-size: 0.9em;
	}

	/* the version range of the full changelog is set in code, but inside a link it is the link */
	.prose :global(a tt),
	.prose :global(a code) {
		padding: 0;
		background: none;
	}

	.prose :global(img) {
		max-width: 100%;
		height: auto;
		border-radius: var(--fds-overlay-corner-radius);
	}

	/* the alerts of github markdown, drawn as a winui infobar */
	.prose :global(.markdown-alert) {
		margin: 0 0 16px;
		padding: 12px 16px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-system-background-attention);
	}

	.prose :global(.markdown-alert p:last-child) {
		margin-bottom: 0;
	}

	.prose :global(.markdown-alert-title) {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 4px;
		font-weight: 600;
	}

	.prose :global(.markdown-alert-title svg) {
		width: 16px;
		height: 16px;
		fill: var(--fds-system-attention);
	}

	.prose :global(.markdown-alert-tip) {
		background: var(--fds-system-background-success);
	}

	.prose :global(.markdown-alert-tip .markdown-alert-title svg) {
		fill: var(--fds-system-success);
	}

	.prose :global(.markdown-alert-warning) {
		background: var(--fds-system-background-caution);
	}

	.prose :global(.markdown-alert-warning .markdown-alert-title svg) {
		fill: var(--fds-system-caution);
	}

	.prose :global(.markdown-alert-caution) {
		background: var(--fds-system-background-critical);
	}

	.prose :global(.markdown-alert-caution .markdown-alert-title svg) {
		fill: var(--fds-system-critical);
	}
</style>
