import { error } from '@sveltejs/kit';
import { relayPicture } from '#lib/pictures.ts';
import { loadReleaseNotes } from '#lib/releases.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// the pictures of the release notes, written next to the page they belong to; the address github
// hands out for one in its html runs out after five minutes
export const prerender = true;
export const trailingSlash = 'never';

export const entries: EntryGenerator = async () => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);
	return notes.flatMap(({ version, pictures }) =>
		pictures.map((_, index) => ({ version, index: `${index}` }))
	);
};

export const GET: RequestHandler = async ({ fetch, params }) => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);
	const source = notes.find((note) => note.version === params.version)?.pictures[
		Number(params.index)
	];
	if (!source) error(404, `No picture ${params.index} in the notes of ${params.version}`);

	return relayPicture(fetch, source);
};
