import { error } from '@sveltejs/kit';

// a picture from github, handed on as a file of this site; the build fetches it once, so the browser
// of a visitor never asks github for it
//
// one answer that does not come through would fail the whole build, so it gets three tries
export async function relayPicture(fetch: typeof globalThis.fetch, source: string) {
	let response = await fetch(source);
	for (let attempt = 1; !response.ok && attempt < 3; attempt++) response = await fetch(source);
	if (!response.ok) error(502, `github answered ${response.status} for ${source}`);

	return new Response(await response.arrayBuffer(), {
		headers: { 'content-type': response.headers.get('content-type') ?? 'image/png' }
	});
}
