import { error } from '@sveltejs/kit';
import { loadReleaseNotes } from '#lib/releases.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// the pictures of the release notes, fetched from github once while the site is built and written
// next to the page they belong to; the address github hands out for one runs out after five minutes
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

	// one answer that does not come through would fail the whole build, so it gets three tries
	let response = await fetch(source);
	for (let attempt = 1; !response.ok && attempt < 3; attempt++) response = await fetch(source);
	if (!response.ok) error(502, `github answered ${response.status} for ${source}`);

	return new Response(await response.arrayBuffer(), {
		headers: { 'content-type': response.headers.get('content-type') ?? 'image/png' }
	});
};
