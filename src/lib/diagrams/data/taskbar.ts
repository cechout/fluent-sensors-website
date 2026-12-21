// the one thing about the taskbar button that a paragraph cannot hold: it is not a window of ours that
// sits over the taskbar, it is a window of ours that lives inside the taskbars own window
//
// the membrane carries the whole statement, the way it does in the drawing of the two processes: above
// it we have a top level window like any other, below it the same window is a child of Shell_TrayWnd and
// has given up everything a top level window owns, its z-order first of all
//
// the task buttons and the tray stood in this band for an afternoon, one column each, because the
// placement rules of the running text are about the gap to either of them; the checker threw both out,
// and it was right to: a stacked drawing is a drawing of movement, every box in it is somewhere a value
// goes, and a neighbour that nothing flows to or from is a floor plan in the wrong engine
// the placement is a fact of its own and the text carries it
//
// the accent is one path and it is the whole drawing: our window, the call, and the same window once it
// is on the other side of the line

import type { StackData } from '#lib/diagrams/stack.ts';

// what the running text of the documentation page measures; the drawing is built to it rather than
// scaled into it, so the labels keep the size they were drawn for
const TextColumn = 760;

export const InsideTheTaskbar: StackData = {
	title: 'A window of ours, inside the taskbars window',
	columns: 1,
	fitWidth: TextColumn,
	bands: [
		{ id: 'ours', label: 'our process', note: 'builds an ordinary window' },
		{ id: 'bar', label: 'the taskbar', note: 'Shell_TrayWnd, drawn by Windows' }
	],
	// the statement of the drawing: one call moves a window from one side of this line to the other
	membranes: [
		{ after: 'ours', above: 'a window of our own', below: 'a child of the taskbars window' }
	],
	boxes: [
		{
			id: 'window',
			band: 'ours',
			column: 0,
			territory: 'ours',
			accent: true,
			label: 'TaskbarWidgetWindow',
			note: 'a WinUI window like any other, until the moment it stops being one'
		},
		{
			id: 'button',
			band: 'bar',
			column: 0,
			territory: 'ours',
			accent: true,
			label: 'the same window, embedded',
			note: 'WS_CHILD: no z-order of its own, it moves and paints with the bar'
		}
	],
	edges: [{ from: 'window', to: 'button', label: 'SetParent', accent: true }]
	// no legend: both boxes are ours and filled, and a filled box is the frame that needs no line
};
