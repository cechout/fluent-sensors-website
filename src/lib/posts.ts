// the posts of the blog, written by hand: a folder per post under src/posts, the text in its index.md
// and the pictures next to it; the folder name is the address, /blog/<folder>/
import { dev } from '$app/env';
import { marked } from 'marked';

export interface PostSummary {
	slug: string;
	title: string;
	date: string; // the day it goes out, 2026-12-24
	description: string; // for the card and for search engines
	picture: string | null; // 16:9 or 4:3, shown on the card and above the text
	draft: boolean; // shown in the dev server only, never built
}

export interface Post extends PostSummary {
	html: string;
}

const Sources = import.meta.glob('/src/posts/*/index.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

// every picture beside a post, by its path; vite gives each the address it ends up at
const Pictures = import.meta.glob('/src/posts/*/*.{png,jpg,jpeg,webp,gif,svg}', {
	query: '?url',
	import: 'default',
	eager: true
}) as Record<string, string>;

// newest first; a draft only in the dev server
export function loadPosts(): Post[] {
	return Object.entries(Sources)
		.map(([path, source]) => toPost(path, source))
		.filter((post) => dev || !post.draft)
		.sort((a, b) => b.date.localeCompare(a.date));
}

function toPost(path: string, source: string): Post {
	const slug = path.split('/').at(-2) ?? '';
	const { fields, body } = splitHead(source);
	const picture = (name: string | undefined) =>
		(name && Pictures[`/src/posts/${slug}/${name}`]) || null;

	// a picture of the folder is written by its file name in the markdown; it gets the address vite
	// gave it
	const html = (marked.parse(body, { async: false }) as string).replace(
		/\ssrc="([^"/:]+)"/g,
		(whole, name: string) => {
			const address = picture(name);
			return address ? ` src="${address}"` : whole;
		}
	);

	return {
		slug,
		title: fields.title ?? slug,
		date: fields.date ?? '',
		description: fields.description ?? '',
		picture: picture(fields.picture),
		draft: fields.draft === 'true',
		html
	};
}

// the head between the two lines of dashes: one key and its value per line, nothing more is needed
function splitHead(source: string) {
	const head = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
	const fields: Record<string, string> = {};
	for (const line of (head?.[1] ?? '').split(/\r?\n/)) {
		const pair = line.match(/^(\w+):\s*(.*)$/);
		if (pair) fields[pair[1]] = pair[2].trim().replace(/^(["'])(.*)\1$/, '$2');
	}
	return { fields, body: head ? source.slice(head[0].length) : source };
}
