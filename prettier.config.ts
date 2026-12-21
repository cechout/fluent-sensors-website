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
		{ files: '*.{json,md,yml,yaml}', options: { useTabs: false, tabWidth: 2 } },
		// the text that is written as text wraps in the window it is read in, so a paragraph is one line
		// in the file and a line break in the middle of one is joined back in; a fenced block is left
		// alone, which is where the drawings of a chapter stand
		{
			files: 'src/{docs,posts}/**/*.md',
			options: { useTabs: false, tabWidth: 2, proseWrap: 'never' }
		}
	]
};

export default config;
