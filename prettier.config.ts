import type { Config } from 'prettier';

const config: Config = {
	useTabs: true,
	singleQuote: true,
	trailingComma: 'none',
	printWidth: 100,
	plugins: ['prettier-plugin-svelte'],
	overrides: [
		{ files: '*.svelte', options: { parser: 'svelte' } },
		// spaces for data and docs, as .editorconfig has it
		{ files: '*.{json,md,yml,yaml}', options: { useTabs: false, tabWidth: 2 } }
	]
};

export default config;
