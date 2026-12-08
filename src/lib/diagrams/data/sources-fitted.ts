// the same drawing as sources.ts, built to the width of the text column instead of hanging out of it:
// the band names move over their bands, the columns share what is left, and nothing is scaled down
//
// it is a copy by construction and not a second set of boxes, so the two cannot drift apart while they
// are compared; whichever look wins, the other one goes
//
// --- revisit: pick one of the two source drawings ---
// Daniel compares this against the drawing above it on the documentation page; once he has picked, the
// loser and this file go

import type { StackData } from '#lib/diagrams/stack.ts';
import { SensorSources } from '#lib/diagrams/data/sources.ts';

// what the running text of the documentation page measures
const TextColumn = 760;

export const SensorSourcesFitted: StackData = {
	...SensorSources,
	title: 'Where a reading comes from, built to the text column',
	// 9 columns of (760 - 8 x 8) / 9 = 77.3, which leaves 53 inside a tile; the longest hardware name,
	// Network, is 7 characters of the 14px label and wants 50, so every tile keeps the type size
	fitWidth: TextColumn,
	columnGap: 8,
	ruler: 'top',
	// the rail wants 46 units of margin that a fitted drawing does not have; the direction goes back into
	// the caption for as long as this variant is being looked at
	rail: undefined
};
