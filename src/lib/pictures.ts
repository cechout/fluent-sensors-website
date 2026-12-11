import { error } from '@sveltejs/kit';
import { loadReleaseNotes } from '#lib/releases.ts';

// pictures from github, handed on as files of this site; the build fetches each once, so the browser of
// a visitor never asks github for it

interface Picture {
	bytes: ArrayBuffer;
	type: string;
}

// every picture fetched so far, by its address; an attachment address names one file for good, so
// nothing here goes stale, and the dev server answers a second request from memory
const fetched = new Map<string, Promise<Picture>>();

function picture(source: string) {
	let pending = fetched.get(source);
	if (!pending) {
		pending = download(source);
		fetched.set(source, pending);
		pending.catch(() => fetched.delete(source)); // the next request tries again
	}
	return pending;
}

// one answer that does not come through would fail the whole build, so it gets three tries
async function download(source: string): Promise<Picture> {
	let response = await fetch(source);
	for (let attempt = 1; !response.ok && attempt < 3; attempt++) response = await fetch(source);
	if (!response.ok) throw new Error(`github answered ${response.status} for ${source}`);
	return {
		bytes: await response.arrayBuffer(),
		type: response.headers.get('content-type') ?? 'image/png'
	};
}

// the browser keeps it for an hour in the dev server; the static host decides on the site
export async function relayPicture(source: string) {
	try {
		const { bytes, type } = await picture(source);
		return new Response(bytes, {
			headers: { 'content-type': type, 'cache-control': 'public, max-age=3600' }
		});
	} catch (reason) {
		error(502, `${reason}`);
	}
}

// starts every picture of the release notes at once, so the changelog finds them ready instead of
// fetching one when it is asked for
export async function prefetchReleasePictures(fetch: typeof globalThis.fetch, token?: string) {
	for (const note of await loadReleaseNotes(fetch, token)) {
		for (const source of note.pictures) picture(source).catch(() => {});
	}
}
