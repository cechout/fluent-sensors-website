<script lang="ts">
	// the community section: a sponsor card next to the ways to help with the app
	import { Button } from 'fluent-svelte';
	import IconChevron from '~icons/fluent/chevron-right-20-regular';
	import IconCode from '~icons/fluent/code-20-regular';
	import IconFeedback from '~icons/fluent/person-feedback-20-regular';
	import IconHeart from '~icons/fluent/heart-24-filled';
	import IconTranslate from '~icons/fluent/translate-20-regular';
	import SectionHeader from '#lib/components/SectionHeader.svelte';
	import { AppRepositoryUrl } from '#lib/releases.ts';

	const SponsorUrl = 'https://github.com/sponsors/cechout';

	const Ways = [
		{
			title: 'Help translate',
			text: 'Bring the app to more people in their own language, on Crowdin.',
			href: 'https://crowdin.com/project/fluent-sensors',
			icon: IconTranslate
		},
		{
			title: 'Contribute code',
			text: 'Build the app from source and open a pull request.',
			href: `${AppRepositoryUrl}/blob/main/.github/CONTRIBUTING.md`,
			icon: IconCode
		},
		{
			title: 'Share feedback',
			text: 'Report a bug or suggest an idea on GitHub.',
			href: `${AppRepositoryUrl}/issues/new/choose`,
			icon: IconFeedback
		}
	];
</script>

<section class="community" id="community" aria-labelledby="community-title">
	<SectionHeader tag="Community" title="Built in the open." id="community-title">
		Fluent Sensors is free and open source. Bug reports, translations and code from the people
		who use it make every version better.
	</SectionHeader>

	<div class="cards">
		<!--  sponsor  -->
		<article class="card sponsor">
			<span class="heart"><IconHeart /></span>
			<h3>Sponsor Fluent Sensors</h3>
			<p>
				Fluent Sensors is a hobby project of one developer. A sponsorship on GitHub helps
				keep new versions coming.
			</p>
			<Button variant="accent" href={SponsorUrl} target="_blank" rel="noopener">
				Sponsor on GitHub
			</Button>
		</article>

		<!--  ways to help  -->
		<article class="card">
			<h3>Get involved</h3>
			<ul class="ways">
				{#each Ways as way (way.title)}
					{@const Icon = way.icon}
					<li>
						<a class="way" href={way.href} target="_blank" rel="noopener">
							<span class="way-icon"><Icon /></span>
							<span class="way-text">
								<strong>{way.title}</strong>
								<span>{way.text}</span>
							</span>
							<span class="chevron"><IconChevron /></span>
						</a>
					</li>
				{/each}
			</ul>
		</article>
	</div>
</section>

<style>
	.community {
		max-width: 1120px;
		margin: 0 auto;
		padding: 96px 24px 0;
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 12px;
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 24px;
		border: 1px solid var(--fds-card-stroke-default);
		border-radius: var(--fds-overlay-corner-radius);
		background: var(--fds-card-background-default);
	}

	h3 {
		margin: 0;
		font-family: var(--fds-font-family-display);
		font-size: var(--fds-subtitle-font-size);
		font-weight: 600;
		line-height: 28px;
	}

	/* --- sponsor --- */

	/* an accent wash from the top left corner, so the card stands apart from the list */
	.sponsor {
		border-color: color-mix(in srgb, var(--fds-accent-default) 45%, transparent);
		background:
			linear-gradient(
				135deg,
				color-mix(in srgb, var(--fds-accent-default) 10%, transparent),
				transparent 60%
			),
			var(--fds-card-background-default);
	}

	.heart {
		--heart: light-dark(#d13654, #ff8fa3);

		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		margin-bottom: 16px;
		border-radius: 50%;
		background: color-mix(in srgb, var(--heart) 14%, transparent);
		color: var(--heart);
	}

	.heart :global(svg) {
		width: 24px;
		height: 24px;
	}

	.sponsor p {
		flex: 1;
		max-width: 360px;
		margin: 4px 0 20px;
		color: var(--fds-text-secondary);
	}

	/* --- ways --- */

	.ways {
		display: flex;
		flex-direction: column;
		gap: 4px;
		align-self: stretch;
		margin: 12px -12px -12px;
		padding: 0;
		list-style: none;
	}

	.way {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 12px;
		border-radius: var(--fds-control-corner-radius);
		color: var(--fds-text-primary);
		text-decoration: none;
	}

	.way:hover {
		background: var(--fds-subtle-fill-secondary);
	}

	.way:active {
		background: var(--fds-subtle-fill-tertiary);
	}

	.way-icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: var(--fds-control-corner-radius);
		background: var(--fds-subtle-fill-secondary);
		color: var(--fds-accent-text-primary);
	}

	.way-icon :global(svg) {
		width: 20px;
		height: 20px;
	}

	.way-text {
		display: flex;
		flex: 1;
		flex-direction: column;
	}

	.way-text span {
		color: var(--fds-text-secondary);
	}

	.chevron {
		display: grid;
		color: var(--fds-text-secondary);
	}

	.chevron :global(svg) {
		width: 16px;
		height: 16px;
	}

	@media (max-width: 900px) {
		.cards {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 600px) {
		.community {
			padding: 64px 16px 0;
		}

		.card {
			padding: 20px;
		}
	}
</style>
