import { error } from '@sveltejs/kit';
import { prefetchReleasePictures } from '#lib/pictures.ts';
import { loadReleaseNotes, loadReleasePage } from '#lib/releases.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// every published release gets its page, whether a link leads to it or not
export const entries: EntryGenerator = async () => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);
	return notes.map(({ version }) => ({ version }));
};

export const load: PageServerLoad = async ({ fetch, params }) => {
	void prefetchReleasePictures(fetch, process.env.GITHUB_TOKEN);
	const page = await loadReleasePage(fetch, process.env.GITHUB_TOKEN, params.version);
	if (!page) error(404, `There is no published release ${params.version}`);
	return page;
};
