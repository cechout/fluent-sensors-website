// where the site is served, and what it calls itself
// a link inside the site stays relative; this is for the places that cannot be relative, where the url
// is a statement about the site rather than a way to reach it: the canonical link, what a chat window
// unfolds a link into, and the sitemap a crawler reads

export const Origin = 'https://fluentsensors.com';

export const SiteName = 'Fluent Sensors';

// the absolute url of a path on this site
export function url(path: string): string {
	return new URL(path, Origin).href;
}
