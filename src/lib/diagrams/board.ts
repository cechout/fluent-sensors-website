// the layout of a board diagram: parts on a coarse grid, the mainboard drawn as the outline they sit in,
// and a rail under the parts that nothing but a kernel driver can reach
//
// it is a floor plan, not a photograph: the grid says what sits on the board, what plugs into it and what
// hangs off it, which is as much geography as the drawing needs to make its point
//
// the three things it draws rather than writes down are the rail of the parts only a kernel driver
// reaches, the socket of a part that plugs in and the lead of a part that hangs off the board; a part
// that is simply soldered on gets none of them, which is what being soldered on looks like

import type { DiagramStyle } from '#lib/diagrams/style.ts';
import { type TextLine, Budget, wrap } from '#lib/diagrams/text.ts';

// how the app gets at the part; it picks the frame, the same way a territory does in a layered drawing
export type BoardReach = 'driver' | 'api';

// where the part physically is, which decides what it is joined to the board with
export type BoardPlace = 'board' | 'slot' | 'outside';

export interface BoardPart {
	id: string;
	label: string;
	note?: string;
	column: number;
	row: number;
	span?: number; // columns covered, one by default
	rows?: number; // rows covered, one by default
	reach: BoardReach;
	place: BoardPlace;
}

export interface BoardOutline {
	label: string;
	fromRow: number;
	toRow: number; // inclusive
}

// the parts only kernel mode can reach, joined by a line of their own under them; the label is what the
// rail means, and it is the only place the drawing says it
export interface BoardRail {
	through: string[]; // in the order the rail runs
	label: string;
}

export interface BoardData {
	title: string; // read out in place of the drawing
	description: string;
	columns: number;
	rows: number;
	fitWidth?: number; // built to the width the page gives it; the cells share what is left
	outline: BoardOutline;
	parts: BoardPart[];
	rail: BoardRail;
}

// === metrics ===

// in px
// one padding for the drawing and for the inside of the board frame, on every side of both
const Pad = 16;
const DefaultCellWidth = 116;
const CellHeight = 62;
const CellGapX = 12;
const CellGapY = 14;
const PartPadX = 12; // as in a box of a stacked drawing, so a box is a box across the chapter
const PartPadY = 11;
const LabelLine = 17; // 14px label
const NoteLine = 14; // 11px note
const NoteGap = 2; // between the last line of the name and the first line of the note
const LabelBaseline = 13;
const NoteBaseline = 10;
const SocketHeight = 3; // the connector a part that plugs in stands in, a flat strip
const SocketShare = 0.4; // how much of the part the socket is wide
const OutlineLabelHead = 12; // from the top edge of the board to the name of it
const OutlineLabelHeight = 12; // the line that name takes
const RailStub = 16; // from the bottom of a part down to the rail
const RailBand = 40; // the room the rail and its line take between two rows
const LeadLength = 26; // of the lead between a part that hangs off the board and the board edge
const RailBaseline = 17; // of the line under the rail
const PortRadius = 3.5; // where a lead meets the board

// === the laid out drawing ===

export interface PlacedPart extends BoardPart {
	x: number;
	y: number;
	width: number;
	height: number;
	labelLines: TextLine[];
	noteLines: TextLine[];
	socket: { x: number; y: number; width: number; height: number } | null;
	lead: { x: number; y1: number; y2: number } | null;
}

export interface PlacedOutline {
	x: number;
	y: number;
	width: number;
	height: number;
	label: TextLine;
}

export interface PlacedRail {
	y: number;
	x1: number;
	x2: number;
	stubs: { x: number; y1: number; y2: number }[];
	labelLines: TextLine[];
}

export interface BoardLayout {
	width: number;
	height: number;
	portRadius: number;
	outline: PlacedOutline;
	parts: PlacedPart[];
	rail: PlacedRail | null;
}

// places every part on the grid and hangs the parts that need the driver off the rail under them
export function layoutBoard(data: BoardData, style: DiagramStyle = 'fluent'): BoardLayout {
	const budget = Budget[style];
	// the cells share whatever the width leaves after the frame and the gaps between them
	const cellWidth = data.fitWidth
		? (data.fitWidth - 2 * Pad - (data.columns - 1) * CellGapX) / data.columns
		: DefaultCellWidth;
	const trackWidth = data.columns * cellWidth + (data.columns - 1) * CellGapX;
	const width = Pad * 2 + trackWidth;
	const top = Pad;

	// the rail runs under the row its parts are in, and takes a band of its own; so do the edges of the
	// board, which have to hold the label strip, the pad and the lead of whatever hangs off them, none
	// of which the grid knows about
	const railRow = Math.min(
		...data.parts.filter((part) => data.rail.through.includes(part.id)).map((part) => part.row)
	);
	// what each part needs inside it: the padding, its name, its note, and the padding again; the lines
	// are wrapped here rather than twice, since the width they wrap to is already known
	const measured = data.parts.map((part) => {
		const span = part.span ?? 1;
		const partWidth = span * cellWidth + (span - 1) * CellGapX;
		const labelLines = wrap(part.label, Math.floor((partWidth - 2 * PartPadX) / budget.label));
		const noteLines = part.note
			? wrap(part.note, Math.floor((partWidth - 2 * PartPadX) / budget.note))
			: [];
		return {
			part,
			partWidth,
			labelLines,
			noteLines,
			content:
				2 * PartPadY +
				labelLines.length * LabelLine +
				(noteLines.length ? NoteGap + noteLines.length * NoteLine : 0)
		};
	});

	// a row is as tall as the part in it that needs the most room, and never shorter than a cell; with a
	// fixed cell height a note that wrapped to a second line sat on the bottom edge of its own part
	const rowHeights = Array.from({ length: data.rows }, () => CellHeight);
	for (const { part, content } of measured) {
		const last = part.row + (part.rows ?? 1) - 1;
		const covered =
			rowHeights.slice(part.row, last + 1).reduce((sum, height) => sum + height, 0) +
			(last - part.row) * CellGapY;
		if (content > covered) rowHeights[last] += content - covered;
	}

	const rowTop = (row: number) => {
		let y = top;
		for (let before = 0; before < row; before += 1) {
			y += rowHeights[before] + CellGapY;
			if (before === railRow) y += RailBand;
			if (before === data.outline.fromRow - 1)
				y += OutlineLabelHead + OutlineLabelHeight + Pad + LeadLength;
			if (before === data.outline.toRow) y += Pad + LeadLength;
		}
		return y;
	};

	// the frame keeps the same padding on all four sides; the name of the board stands in the room above
	// the first row, which is that padding plus the line the name takes
	const rowBottom = (row: number) => rowTop(row) + rowHeights[row];
	const outlineBottom = rowBottom(data.outline.toRow) + Pad;
	const outlineHead = rowTop(data.outline.fromRow) - Pad - OutlineLabelHeight - OutlineLabelHead;

	const parts: PlacedPart[] = measured.map(({ part, partWidth, labelLines, noteLines }) => {
		const x = Pad + part.column * (cellWidth + CellGapX);
		const y = rowTop(part.row);
		const partHeight = rowBottom(part.row + (part.rows ?? 1) - 1) - y;
		const middle = x + partWidth / 2;

		// a part above the board hangs off its top edge, one under it off the bottom edge
		const above = part.row < data.outline.fromRow;
		const lead =
			part.place === 'outside'
				? {
						x: middle,
						y1: above ? y + partHeight : y,
						y2: above ? outlineHead : outlineBottom
					}
				: null;

		return {
			...part,
			x,
			y,
			width: partWidth,
			height: partHeight,
			labelLines: labelLines.map((text, line) => ({
				text,
				x: x + PartPadX,
				y: y + PartPadY + line * LabelLine + LabelBaseline
			})),
			noteLines: noteLines.map((text, line) => ({
				text,
				x: x + PartPadX,
				y:
					y +
					PartPadY +
					labelLines.length * LabelLine +
					NoteGap +
					line * NoteLine +
					NoteBaseline
			})),
			// a part that plugs in stands in a socket on the board; one that is soldered on stands on
			// nothing, which is the whole difference between them
			socket:
				part.place === 'slot'
					? {
							x: middle - (partWidth * SocketShare) / 2,
							y: y + partHeight,
							width: partWidth * SocketShare,
							height: SocketHeight
						}
					: null,
			lead
		};
	});

	const outline: PlacedOutline = {
		x: 0,
		y: outlineHead,
		width,
		height: outlineBottom - outlineHead,
		label: {
			text: data.outline.label,
			x: Pad,
			y: outlineHead + OutlineLabelHead + 10
		}
	};

	const byId = new Map(parts.map((part) => [part.id, part]));
	const through = data.rail.through.map((id) => byId.get(id)).filter(Boolean) as PlacedPart[];

	let rail: PlacedRail | null = null;
	if (through.length) {
		const railY = rowBottom(railRow) + RailStub;
		const x1 = through[0].x;
		const x2 = through[through.length - 1].x + through[through.length - 1].width;
		const chars = Math.floor((x2 - x1) / budget.note);
		rail = {
			y: railY,
			x1,
			x2,
			stubs: through.map((part) => ({
				x: part.x + part.width / 2,
				y1: part.y + part.height,
				y2: railY
			})),
			labelLines: wrap(data.rail.label, chars).map((text, line) => ({
				text,
				x: (x1 + x2) / 2,
				y: railY + RailBaseline + line * NoteLine
			}))
		};
	}

	const lowest = Math.max(
		outlineBottom,
		...parts.map((part) => part.y + part.height),
		...(rail ? [rail.y + RailBaseline + rail.labelLines.length * NoteLine] : [])
	);

	return {
		width,
		height: lowest + Pad,
		portRadius: PortRadius,
		outline,
		parts,
		rail
	};
}
