// the layout of a board diagram: parts on a coarse grid, the mainboard drawn as the outline they sit in,
// and a spine running through the parts that can only be reached from kernel mode
//
// it is a floor plan, not a photograph: the grid says what sits on the board, what plugs into it and what
// hangs off it, which is as much geography as the drawing needs to make its point

import { type TextLine, LabelCharWidth, NoteCharWidth, wrap } from '#lib/diagrams/text.ts';

// how the app gets at the part; it picks the frame, the same way a territory does in a layered drawing
export type BoardReach = 'driver' | 'api';

// where the part physically is, which decides whether it gets a connector drawn on it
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

export interface BoardData {
	title: string; // read out in place of the drawing
	description: string;
	columns: number;
	rows: number;
	fitWidth?: number; // built to the width the page gives it; the cells share what is left
	outline: BoardOutline;
	parts: BoardPart[];
	spine: { through: string[] }; // the parts only kernel mode can reach, in the order the line runs
	legend: { driver: string; api: string };
}

// === metrics ===

// in px
const FramePad = 10;
const DefaultCellWidth = 116;
const CellHeight = 62;
const CellGapX = 12;
const CellGapY = 14;
const PartPadX = 11;
const PartPadY = 9;
const LabelLine = 17; // 14px label
const NoteLine = 14; // 11px note
const LabelBaseline = 13;
const NoteBaseline = 10;
const OutlinePad = 12; // how far the board outline reaches past the parts inside it
const OutlineLabelHeight = 18;
const SlotDepth = 7; // the connector drawn on a part that plugs in
const LegendGap = 16;
const LegendLine = 18;

// === the laid out drawing ===

export interface PlacedPart extends BoardPart {
	x: number;
	y: number;
	width: number;
	height: number;
	labelLines: TextLine[];
	noteLines: TextLine[];
	slot: { x: number; y1: number; y2: number } | null;
}

export interface PlacedOutline {
	x: number;
	y: number;
	width: number;
	height: number;
	label: TextLine;
}

export interface BoardLayout {
	width: number;
	height: number;
	outline: PlacedOutline;
	parts: PlacedPart[];
	spine: string | null;
	legend: { driver: TextLine; api: TextLine; markY: number[] };
}

// places every part on the grid and runs the spine through the parts that need the driver
export function layoutBoard(data: BoardData): BoardLayout {
	// the cells share whatever the width leaves after the frame and the gaps between them
	const cellWidth = data.fitWidth
		? (data.fitWidth - 2 * FramePad - (data.columns - 1) * CellGapX) / data.columns
		: DefaultCellWidth;
	const trackWidth = data.columns * cellWidth + (data.columns - 1) * CellGapX;
	const width = FramePad * 2 + trackWidth;
	const top = FramePad;

	const parts: PlacedPart[] = data.parts.map((part) => {
		const span = part.span ?? 1;
		const rows = part.rows ?? 1;
		const partWidth = span * cellWidth + (span - 1) * CellGapX;
		const partHeight = rows * CellHeight + (rows - 1) * CellGapY;
		const x = FramePad + part.column * (cellWidth + CellGapX);
		const y = top + part.row * (CellHeight + CellGapY);

		const labelChars = Math.floor((partWidth - 2 * PartPadX) / LabelCharWidth);
		const noteChars = Math.floor((partWidth - 2 * PartPadX) / NoteCharWidth);
		const labelLines = wrap(part.label, labelChars);
		const noteLines = part.note ? wrap(part.note, noteChars) : [];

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
				y: y + PartPadY + labelLines.length * LabelLine + 2 + line * NoteLine + NoteBaseline
			})),
			// a part that plugs in gets its connector drawn on the edge it plugs in at
			slot:
				part.place === 'slot'
					? { x: x - SlotDepth, y1: y + partHeight * 0.25, y2: y + partHeight * 0.75 }
					: null
		};
	});

	const outlineTop = top + data.outline.fromRow * (CellHeight + CellGapY) - OutlinePad;
	const outlineBottom =
		top + data.outline.toRow * (CellHeight + CellGapY) + CellHeight + OutlinePad;
	const outline: PlacedOutline = {
		x: FramePad - OutlinePad / 2,
		y: outlineTop - OutlineLabelHeight,
		width: trackWidth + OutlinePad,
		height: outlineBottom - outlineTop + OutlineLabelHeight,
		label: {
			text: data.outline.label,
			x: FramePad - OutlinePad / 2 + 10,
			y: outlineTop - OutlineLabelHeight + 13
		}
	};

	const byId = new Map(parts.map((part) => [part.id, part]));
	const through = data.spine.through.map((id) => byId.get(id)).filter(Boolean) as PlacedPart[];

	// the spine carries no label of its own; the first legend line is what it means
	const spine = through.length
		? through
				.map(
					(part, index) =>
						`${index ? 'L' : 'M'} ${part.x + part.width / 2} ${part.y + part.height / 2}`
				)
				.join(' ')
		: null;

	const lowest = Math.max(outlineBottom, ...parts.map((part) => part.y + part.height));
	const legendY = lowest + LegendGap;

	return {
		width,
		height: legendY + 2 * LegendLine + FramePad,
		outline,
		parts,
		spine,
		legend: {
			driver: { text: data.legend.driver, x: FramePad + 26, y: legendY + 11 },
			api: { text: data.legend.api, x: FramePad + 26, y: legendY + LegendLine + 11 },
			markY: [legendY + 7, legendY + LegendLine + 7]
		}
	};
}
