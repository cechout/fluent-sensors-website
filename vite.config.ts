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
			adapter: adapter()
		}),
		// fluent system icons as svelte components, inlined at build time (~icons/fluent/...)
		Icons({ compiler: 'svelte' })
	]
});
