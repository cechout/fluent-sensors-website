// the layout of a time diagram: rows on a shared time axis, each a run of blocks whose width is how long
// they took, with an axis under them and brackets that measure the distance between two moments
//
// the axis is what makes a cadence row readable: the moments the loop is aiming at are drawn once, as
// dashed lines through every row, so a row that misses them misses them visibly

import type { DiagramStyle } from '#lib/diagrams/style.ts';
import { type TextLine, typeset } from '#lib/diagrams/text.ts';
import { HeadHeight, laidHeading } from '#lib/diagrams/heading.ts';

export interface TimeSegment {
	length: number; // in ms
	// a hold is a wait of its own kind: the value is already read and is being kept back for its
	// deadline, which is what keeps the read duration out of the cadence
	kind: 'tick' | 'wait' | 'read' | 'hold';
	label?: string; // written inside the block when it fits
}

export interface TimeMark {
	at: number; // in ms from the start of the row
	label: string;
}

export interface TimeSpan {
	from: number;
	to: number;
	label: string;
}

// the distance between two moments of one row, measured under it; an error bracket is the one that says
// what the row is doing wrong
export interface TimeBracket {
	from: number;
	to: number;
	label: string;
	error?: boolean;
	line?: number; // two brackets that do not overlap can share a line; by default each gets its own
}

// the moments every row is measured against, drawn once as dashed lines through the whole drawing
export interface TimeAxis {
	every: number; // in ms
	count: number; // how many moments, counting the one at zero
	unit: string; // written after the last number
}

export interface TimeRow {
	label: string;
	segments: TimeSegment[];
	note?: string; // the line under the row that says what the rule costs
	marks?: TimeMark[];
	brackets?: TimeBracket[];
	span?: TimeSpan;
	accent?: boolean; // the row the text beside the drawing is about
}

export interface TimeData {
	title: string; // read out in place of the drawing; what it says instead stands with the text
	// the drawing is built to the width the page gives it and the scale follows from it; a drawing
	// without one keeps the px per ms it carries
	fitWidth?: number;
	scale?: number; // px per ms
	rows: TimeRow[];
	axis?: TimeAxis;
}

// === metrics ===

// in px
const FramePad = 8;
// the line under a row belongs to the row above it and not to the heading under it, so it sits closer to
// what it is about than to what comes next
const NoteHead = 12;
const NoteLine = 16;
const NoteBaseline = 12;
const BarHeight = 22;
const RowGap = 26;
const MarkHead = 18; // the room a row with marks takes above the bar
// a mark on the first moment is centred where the heading of the row starts, so the two never share a
// line: a row with marks keeps this much between its name and the label hanging over the bar
const MarkHeadClear = 16;
const MarkFoot = 6; // how far a mark reaches below the bar
const SpanHead = 10; // between the bar and the span under it
const SpanFoot = 20;
const BracketHead = 7; // between the bar and the first bracket under it
const BracketLine = 17;
const InsideBaseline = 15; // of an 11px label inside a block
// the clear space a name inside a block keeps on each side; the character budget is the widest an 11px
// character gets, which a word of lowercase is well under, so a name that passes this has more room
// than the test grants it
const InsideClear = 4;
const AxisHead = 12; // between the last row and the axis
const AxisTick = 5;
const AxisFoot = 20;

// half the label of a mark, which is centred on its moment and hangs past the end of the track when the
// moment is the first or the last one
const MarkBleed = 32;

// === the laid out drawing ===

export interface PlacedBlock {
	x: number;
	width: number;
	kind: TimeSegment['kind'];
	label: TextLine | null;
}

export interface PlacedMark {
	x: number;
	y1: number;
	y2: number;
	label: TextLine;
}

export interface PlacedSpan {
	x1: number;
	x2: number;
	y: number;
	label: TextLine;
}

export interface PlacedBracket extends PlacedSpan {
	error: boolean;
}

export interface PlacedTimeRow {
	accent: boolean;
	mark: { x: number; y: number; width: number; height: number };
	label: TextLine;
	noteLines: TextLine[];
	blocks: PlacedBlock[];
	marks: PlacedMark[];
	brackets: PlacedBracket[];
	span: PlacedSpan | null;
	barTop: number;
}

export interface PlacedAxis {
	y: number;
	x1: number;
	x2: number;
	ticks: { x: number; label: TextLine }[];
	grid: { x: number; y1: number; y2: number }[];
}

export interface TimeLayout {
	width: number;
	height: number;
	rows: PlacedTimeRow[];
	axis: PlacedAxis | null;
}

// stacks the rows top to bottom; every row starts at the same x, so their lengths compare by eye
export function layoutTime(data: TimeData, style: DiagramStyle = 'fluent'): TimeLayout {
	const type = typeset(style);
	const longest = Math.max(
		...data.rows.map((row) => row.segments.reduce((sum, part) => sum + part.length, 0)),
		data.axis ? (data.axis.count - 1) * data.axis.every : 0
	);
	// nothing stands beside the track: the name of a row is a heading over it and what the rule costs is
	// a line under it, so the whole width of the drawing is time
	// what hangs past the ends of the track: a mark label centred on the first or the last moment, and
	// the number under the last tick of the axis, which carries the unit and is the longest of them
	const axisTail = data.axis
		? type.width(
				`${(data.axis.count - 1) * data.axis.every} ${data.axis.unit}`,
				type.size.small
			) / 2
		: 0;
	const bleed = Math.max(data.rows.some((row) => row.marks?.length) ? MarkBleed : 0, axisTail);
	const trackX = FramePad + bleed;
	const trackWidth = data.fitWidth ? data.fitWidth - 2 * trackX : longest * (data.scale ?? 1);
	const scale = trackWidth / longest;
	const width = data.fitWidth ?? trackX + trackWidth + bleed + FramePad;

	const rows: PlacedTimeRow[] = [];
	let y = FramePad;

	for (const row of data.rows) {
		const head = laidHeading(row.label, trackX, y);
		// a mark label stands above the bar, so a row that has one starts that much lower
		const barTop = y + HeadHeight + (row.marks?.length ? MarkHead + MarkHeadClear : 0);

		let at = 0;
		const blocks = row.segments.map((part) => {
			const x = trackX + at * scale;
			const blockWidth = part.length * scale;
			at += part.length;
			return {
				x,
				width: blockWidth,
				kind: part.kind,
				// a name only goes inside a block wide enough to hold it
				label:
					part.label &&
					blockWidth > type.width(part.label, type.size.small) + 2 * InsideClear
						? { text: part.label, x: x + blockWidth / 2, y: barTop + InsideBaseline }
						: null
			};
		});

		const marks = (row.marks ?? []).map((mark) => ({
			x: trackX + mark.at * scale,
			y1: barTop - MarkHead + 6,
			y2: barTop + BarHeight + MarkFoot,
			label: { text: mark.label, x: trackX + mark.at * scale, y: barTop - MarkHead + 2 }
		}));

		// the brackets stack under the bar in the order they are given
		const brackets = (row.brackets ?? []).map((bracket, index) => {
			const bracketY =
				barTop + BarHeight + BracketHead + (bracket.line ?? index) * BracketLine;
			return {
				x1: trackX + bracket.from * scale,
				x2: trackX + bracket.to * scale,
				y: bracketY,
				error: bracket.error ?? false,
				label: {
					text: bracket.label,
					x: trackX + ((bracket.from + bracket.to) / 2) * scale,
					y: bracketY + 12
				}
			};
		});

		const bracketLines = (row.brackets ?? []).reduce(
			(most, bracket, index) => Math.max(most, (bracket.line ?? index) + 1),
			0
		);
		const spanY = barTop + BarHeight + bracketLines * BracketLine + SpanHead;
		const span = row.span
			? {
					x1: trackX + row.span.from * scale,
					x2: trackX + row.span.to * scale,
					y: spanY,
					label: {
						text: row.span.label,
						x: trackX + ((row.span.from + row.span.to) / 2) * scale,
						y: spanY + 14
					}
				}
			: null;

		// everything the row says about itself sits under it, over the full width of the track
		const under =
			barTop + BarHeight + bracketLines * BracketLine + (row.span ? SpanHead + SpanFoot : 0);
		const noteLines = row.note
			? type.lay(
					row.note,
					trackWidth,
					type.size.note,
					trackX,
					under + NoteHead,
					NoteLine,
					NoteBaseline
				)
			: [];

		rows.push({
			accent: row.accent ?? false,
			mark: head.mark,
			label: head.label,
			noteLines,
			blocks,
			marks,
			brackets,
			span,
			barTop
		});

		y = (noteLines.length ? under + NoteHead + noteLines.length * NoteLine : under) + RowGap;
	}

	const lastRow = y - RowGap;
	const axis = data.axis
		? {
				y: lastRow + AxisHead,
				x1: trackX,
				x2: trackX + trackWidth,
				ticks: Array.from({ length: data.axis.count }, (_, index) => {
					const at = index * data.axis!.every;
					const last = index === data.axis!.count - 1;
					return {
						x: trackX + at * scale,
						label: {
							text: last ? `${at} ${data.axis!.unit}` : `${at}`,
							x: trackX + at * scale,
							y: lastRow + AxisHead + AxisTick + 13
						}
					};
				}),
				// the dashed lines rise from every moment of the axis through every row above it
				grid: Array.from({ length: data.axis.count }, (_, index) => ({
					x: trackX + index * data.axis!.every * scale,
					y1: FramePad,
					y2: lastRow + AxisHead
				}))
			}
		: null;

	return {
		width,
		height: (axis ? axis.y + AxisFoot : lastRow) + FramePad,
		rows,
		axis
	};
}
