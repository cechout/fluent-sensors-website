import { error } from '@sveltejs/kit';
import { loadChapter } from '#lib/chapter.ts';
import { Chapters, Opening } from '#lib/docs.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// a chapter that is written has an address of its own, except the one the documentation opens on, which
// is /docs; a chapter that is only listed has none yet, so its name here is a 404 rather than an empty
// page
const written = Chapters.filter((chapter) => chapter.path && chapter.slug !== Opening);

export const entries: EntryGenerator = () => written.map((chapter) => ({ chapter: chapter.slug }));

export const load: PageServerLoad = ({ params }) => {
	const listed = written.find((chapter) => chapter.slug === params.chapter);
	if (!listed) error(404, `there is no chapter called ${params.chapter}`);
	return { slug: listed.slug, chapter: loadChapter(listed.slug) };
};
