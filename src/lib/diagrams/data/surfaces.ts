// the five surfaces, standing on their own: the bottom band of the drawing of where a reading goes, cut
// out and nothing else
//
// it is not that drawing again, and the difference is what it carries: the fan was the argument there,
// and here the argument is the row itself, four windows and a file, one of which Windows draws rather
// than us
//
// the boxes are the same objects, not copies of them: they come from the drawing they were cut out of,
// so a change to a name or a note there reaches this one, and the reader meets the same five boxes with
// the same words on them in both chapters
//
// a number on each, the one in the heading of the section that opens it; only here, since the drawing
// the row was cut out of has no sections to point to
//
// no arrows: nothing flows here, the five are simply what the chapter opens one by one, and the engine
// only measures what connects to what in a drawing that has arrows in it

import type { StackData } from '#lib/diagrams/stack.ts';
import { Surfaces } from '#lib/diagrams/data/fanout.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

const Numbers = ['①', '②', '③', '④', '⑤'];

export const FiveSurfaces: StackData = {
	title: 'The five surfaces',
	columns: 5,
	fitWidth: TextColumn,
	columnGap: 8,
	bands: [
		{
			id: 'surfaces',
			label: 'what the app has',
			note: 'four to look at, one to read later'
		}
	],
	boxes: Surfaces.map((box, index) => ({ ...box, label: `${Numbers[index]} ${box.label}` })),
	// the one frame that cannot explain itself, the same line the drawings on either side of this one
	// carry for it
	legend: [{ territory: 'outside', label: 'not our code at all' }]
};
