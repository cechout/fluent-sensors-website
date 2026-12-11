import { fileURLToPath } from 'node:url';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	resolve: {
		alias: [
			// fluent-svelte under svelte 5, see the workaround in the target file
			{
				find: /^svelte\/internal$/,
				replacement: fileURLToPath(
					new URL('./src/lib/fluent/svelte-internal.ts', import.meta.url)
				)
			}
		]
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// runes mode for our own components; libraries in node_modules keep their own mode
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			prerender: {
				// the blog builds a page for every published post, and while there is none yet its post route
				// has nothing to build; any other route the build never reaches still fails it
				handleUnseenRoutes: ({ routes, message }) => {
					if (routes.every((route) => route === '/blog/[slug]')) return;
					throw new Error(message);
				}
			}
		}),
		// fluent system icons as svelte components, inlined at build time (~icons/fluent/...)
		Icons({ compiler: 'svelte' })
	]
});
