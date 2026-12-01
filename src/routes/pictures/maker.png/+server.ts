import { relayPicture } from '#lib/pictures.ts';
import type { RequestHandler } from './$types';

// the profile picture of the developer for the community section
export const prerender = true;

export const GET: RequestHandler = ({ fetch }) =>
	relayPicture(fetch, 'https://github.com/cechout.png?size=160');
