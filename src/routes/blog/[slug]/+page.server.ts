import { error } from '@sveltejs/kit';
import { loadPosts } from '#lib/posts.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

// every published post gets its page; a draft is left out, since the build never sees it
export const entries: EntryGenerator = () => loadPosts().map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
	const posts = loadPosts();
	const index = posts.findIndex((post) => post.slug === params.slug);
	if (index < 0) error(404, `There is no post ${params.slug}`);

	const step = (at: number) =>
		posts[at] ? { slug: posts[at].slug, title: posts[at].title } : null;
	return { post: posts[index], newer: step(index - 1), older: step(index + 1) };
};
