<script lang="ts">
	// the app on a windows desktop: wallpaper with the taskbar, the main window and a desktop widget as
	// separate stills; window and widget drift apart while the page scrolls, the wallpaper stays
	// an empty slot shows a placeholder of its shape

	interface Still {
		light?: string;
		dark?: string;
	}

	// --- revisit: hero screenshots ---
	// the slots stay empty until the screenshot session; each then gets a light and a dark still of the
	// running app; the wallpaper with the taskbar is cut down to 2:1 from a full screen, and the layer
	// positions in the style block are tuned to them
	const Wallpaper: Still = {};
	const MainWindow: Still = {};
	const DesktopWidget: Still = {};
</script>

{#snippet still(source: Still, label: string)}
	{#if source.light && source.dark}
		<img class="light-only" src={source.light} alt="" loading="lazy" />
		<img class="dark-only" src={source.dark} alt="" loading="lazy" />
	{:else}
		<div class="placeholder"><span>{label}</span></div>
	{/if}
{/snippet}

<div
	class="stage"
	role="img"
	aria-label="Fluent Sensors on a Windows desktop: the sensor list, a desktop widget and the taskbar widget"
>
	<!--  wallpaper with the taskbar and its widget  -->
	<div class="layer wallpaper">
		{#if Wallpaper.light && Wallpaper.dark}
			{@render still(Wallpaper, '')}
		{:else}
			<div class="taskbar"><span>Wallpaper and taskbar with the taskbar widget</span></div>
		{/if}
	</div>

	<!--  main window  -->
	<div class="layer window">{@render still(MainWindow, 'Main window')}</div>

	<!--  desktop widget  -->
	<!--  (in front of the window, so it drifts the most)  -->
	<div class="layer widget">{@render still(DesktopWidget, 'Desktop widget')}</div>
</div>

<style>
	/* === stage === */

	.stage {
		container-type: inline-size;
		view-timeline: --stage block;
		position: relative;
		aspect-ratio: 2 / 1;
		overflow: hidden;
		border-radius: 12px;
		box-shadow: 0 16px 48px rgb(0 0 0 / 0.18);

		/* stands in for the wallpaper; a soft take on the windows 11 bloom */
		background:
			radial-gradient(
				ellipse 70% 80% at 72% 115%,
				light-dark(#3d8ef0, #1c62d8) 0%,
				light-dark(#8fbdf2, #0d3a8f) 38%,
				transparent 72%
			),
			radial-gradient(
				ellipse 55% 60% at 10% 0%,
				light-dark(#e3eef9, #16284f) 0%,
				transparent 70%
			),
			light-dark(#c4d9ee, #0a1428);
	}

	.layer {
		position: absolute;
	}

	.layer img {
		display: block;
		width: 100%;
		height: auto;
	}

	.wallpaper {
		inset: 0;
	}

	.wallpaper img {
		height: 100%;
		object-fit: cover;
	}

	/* positions in percent of the stage, so the composition scales as one */
	.window {
		top: 8%;
		left: 34%;
		width: 54%;
	}

	.widget {
		top: 14%;
		left: 9%;
		width: 20%;
	}

	.window :is(img, .placeholder),
	.widget :is(img, .placeholder) {
		border-radius: 6px;
		box-shadow: 0 1.5cqw 3cqw rgb(0 0 0 / 0.28);
	}

	/* --- theme --- */

	/* the system theme, unless the theme switch set data-theme on the root */
	.dark-only {
		display: none;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .light-only {
			display: none;
		}

		:global(:root:not([data-theme='light'])) .dark-only {
			display: block;
		}
	}

	:global(:root[data-theme='dark']) .light-only {
		display: none;
	}

	:global(:root[data-theme='dark']) .dark-only {
		display: block;
	}

	/* === placeholders === */

	.placeholder {
		display: grid;
		place-items: center;
		border: 1px dashed light-dark(rgb(0 0 0 / 0.25), rgb(255 255 255 / 0.25));
		background: light-dark(rgb(238 241 245 / 0.9), rgb(31 32 36 / 0.9));
	}

	.window .placeholder {
		aspect-ratio: 4 / 3;
	}

	.widget .placeholder {
		aspect-ratio: 7 / 10;
	}

	/* the windows 11 taskbar on a 16:10 screen cut to 2:1, about 6 percent of what is left */
	.taskbar {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		display: grid;
		place-items: center;
		height: 6%;
		background: light-dark(rgb(243 243 243 / 0.85), rgb(32 32 32 / 0.85));
	}

	.placeholder span,
	.taskbar span {
		color: light-dark(rgb(0 0 0 / 0.62), rgb(255 255 255 / 0.786));
		font-size: clamp(6px, 1.1cqw, 14px);
		white-space: nowrap;
	}

	/* === parallax === */

	/* drift in percent of the own height over the time the stage crosses the viewport */
	@media (prefers-reduced-motion: no-preference) {
		@supports (animation-timeline: view()) {
			.window,
			.widget {
				animation: drift linear both;
				animation-timeline: --stage;
				animation-range: cover;
			}

			.window {
				--drift: 11%;
			}

			.widget {
				--drift: 28%;
			}
		}
	}

	@keyframes drift {
		from {
			transform: translateY(var(--drift));
		}

		to {
			transform: translateY(calc(var(--drift) * -1));
		}
	}
</style>
