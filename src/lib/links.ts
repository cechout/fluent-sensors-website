// where a link goes decides its glyph: the chevron of an inside link while it stays on this site, the
// open glyph when it leaves it
// a link that moves onto a page of this site later changes by itself

export function leavesSite(href: string) {
	return !href.startsWith('/') && !href.startsWith('#');
}
