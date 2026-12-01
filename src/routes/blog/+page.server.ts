import { loadPosts } from '#lib/posts.ts';
import type { PageServerLoad } from './$types';

// the list carries no text, only what a card shows
export const load: PageServerLoad = () => ({
	posts: loadPosts().map(({ html, ...summary }) => summary)
});
