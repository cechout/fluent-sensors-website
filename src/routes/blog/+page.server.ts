import { loadReleaseNotes } from '#lib/releases.ts';
import type { PageServerLoad } from './$types';

// the list carries no notes, only what a card shows; the notes stay on the page of each release
export const load: PageServerLoad = async ({ fetch }) => {
	const notes = await loadReleaseNotes(fetch, process.env.GITHUB_TOKEN);
	return {
		posts: notes.map(({ version, subtitle, publishedAt, intro, banner }) => ({
			version,
			subtitle,
			publishedAt,
			intro,
			banner
		}))
	};
};
