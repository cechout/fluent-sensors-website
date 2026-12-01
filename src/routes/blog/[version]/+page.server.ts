import { error } from '@sveltejs/kit';
import { loadReleaseNotes } from '#lib/releases.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// every published release gets its page, whether a link leads to it or not
export const entries: EntryGenerator = async () => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);
	return notes.map(({ version }) => ({ version }));
};

export const load: PageServerLoad = async ({ fetch, params }) => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);
	const index = notes.findIndex((note) => note.version === params.version);
	if (index < 0) error(404, `There is no published release ${params.version}`);

	const { pictures, ...note } = notes[index];
	return {
		note,
		newer: notes[index - 1]?.version ?? null,
		older: notes[index + 1]?.version ?? null,
		// every release for the navigation down the left
		all: notes.map(({ version, publishedAt }) => ({ version, publishedAt }))
	};
};
