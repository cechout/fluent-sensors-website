// the layout of a time diagram: rows on a shared time axis, each a run of blocks whose width is how long
// they took, with an axis under them and brackets that measure the distance between two moments
//
// the axis is what makes a cadence row readable: the moments the loop is aiming at are drawn once, as
// dashed lines through every row, so a row that misses them misses them visibly

import { type TextLine, NoteCharWidth, lay } from '#lib/diagrams/text.ts';

export interface TimeSegment {
	length: number; // in ms
	kind: 'tick' | 'wait' | 'read';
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
	note?: string; // the caption to the right of the row
	marks?: TimeMark[];
	brackets?: TimeBracket[];
	span?: TimeSpan;
	accent?: boolean; // the row the text beside the drawing is about
}

export interface TimeData {
	title: string; // read out in place of the drawing
	description: string;
	scale: number; // px per ms
	rows: TimeRow[];
	axis?: TimeAxis;
}

// === metrics ===

// in px
const FramePad = 8;
const LabelWidth = 104;
const NoteGap = 18;
const NoteWidth = 240;
const NoteLine = 16;
const NoteBaseline = 12;
const BarHeight = 22;
const RowGap = 14;
const MarkHead = 18; // the room a row with marks takes above the bar
const MarkFoot = 6; // how far a mark reaches below the bar
const SpanHead = 10; // between the bar and the span under it
const SpanFoot = 20;
const BracketHead = 7; // between the bar and the first bracket under it
const BracketLine = 17;
const LabelBaseline = 15; // of a 14px row label against the bar top
const InsideBaseline = 15; // of an 11px label inside a block
const AxisHead = 12; // between the last row and the axis
const AxisTick = 5;
const AxisFoot = 20;

const MarkOverhang = 92; // room for a mark label centred on the last moment of the axis
const MarkBleed = 32; // half of that label, which hangs past the end of the axis into the note column

const TrackX = FramePad + LabelWidth;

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
export function layoutTime(data: TimeData): TimeLayout {
	const longest = Math.max(
		...data.rows.map((row) => row.segments.reduce((sum, part) => sum + part.length, 0)),
		data.axis ? (data.axis.count - 1) * data.axis.every : 0
	);
	const trackWidth = longest * data.scale;
	// the note column is only reserved when a row carries one; without it the drawing still needs room
	// for the mark label that hangs over the end of the axis
	const hasNote = data.rows.some((row) => row.note);
	// the label of a mark on the last moment is centred on it and hangs past the end of the axis, so the
	// note column starts behind that rather than on top of it
	const bleed = data.rows.some((row) => row.marks?.length) ? MarkBleed : 0;
	const noteX = TrackX + trackWidth + bleed + NoteGap;
	const width = hasNote ? noteX + NoteWidth + FramePad : TrackX + trackWidth + MarkOverhang;

	const rows: PlacedTimeRow[] = [];
	let y = FramePad;

	const noteChars = Math.floor(NoteWidth / NoteCharWidth);

	for (const row of data.rows) {
		// a note that is taller than the bar is centred against it and reaches above it, and so does the
		// label of a mark; the row starts low enough for the taller of the two
		const noteCount = row.note ? Math.ceil(row.note.length / noteChars) : 0;
		const noteOverhang = Math.max(0, (noteCount * NoteLine - BarHeight) / 2);
		const barTop = y + Math.max(row.marks?.length ? MarkHead : 0, noteOverhang);

		let at = 0;
		const blocks = row.segments.map((part) => {
			const x = TrackX + at * data.scale;
			const blockWidth = part.length * data.scale;
			at += part.length;
			return {
				x,
				width: blockWidth,
				kind: part.kind,
				// a name only goes inside a block wide enough to hold it
				label:
					part.label && blockWidth > part.label.length * 5.6 + 12
						? { text: part.label, x: x + blockWidth / 2, y: barTop + InsideBaseline }
						: null
			};
		});

		const marks = (row.marks ?? []).map((mark) => ({
			x: TrackX + mark.at * data.scale,
			y1: barTop - MarkHead + 6,
			y2: barTop + BarHeight + MarkFoot,
			label: { text: mark.label, x: TrackX + mark.at * data.scale, y: barTop - MarkHead + 2 }
		}));

		// the brackets stack under the bar in the order they are given
		const brackets = (row.brackets ?? []).map((bracket, index) => {
			const bracketY =
				barTop + BarHeight + BracketHead + (bracket.line ?? index) * BracketLine;
			return {
				x1: TrackX + bracket.from * data.scale,
				x2: TrackX + bracket.to * data.scale,
				y: bracketY,
				error: bracket.error ?? false,
				label: {
					text: bracket.label,
					x: TrackX + ((bracket.from + bracket.to) / 2) * data.scale,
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
					x1: TrackX + row.span.from * data.scale,
					x2: TrackX + row.span.to * data.scale,
					y: spanY,
					label: {
						text: row.span.label,
						x: TrackX + ((row.span.from + row.span.to) / 2) * data.scale,
						y: spanY + 14
					}
				}
			: null;

		// a note wraps in its column and is centred against the bar, so a long one does not run off the
		// drawing and a short one still lines up with its row
		const noteLines = row.note
			? lay(
					row.note,
					noteChars,
					noteX,
					barTop + (BarHeight - noteCount * NoteLine) / 2,
					NoteLine,
					NoteBaseline
				)
			: [];

		rows.push({
			accent: row.accent ?? false,
			label: { text: row.label, x: FramePad, y: barTop + LabelBaseline },
			noteLines,
			blocks,
			marks,
			brackets,
			span,
			barTop
		});

		const content = Math.max(BarHeight, noteLines.length * NoteLine);
		y =
			barTop +
			content +
			bracketLines * BracketLine +
			(row.span ? SpanHead + SpanFoot : 0) +
			RowGap;
	}

	const lastRow = y - RowGap;
	const axis = data.axis
		? {
				y: lastRow + AxisHead,
				x1: TrackX,
				x2: TrackX + trackWidth,
				ticks: Array.from({ length: data.axis.count }, (_, index) => {
					const at = index * data.axis!.every;
					const last = index === data.axis!.count - 1;
					return {
						x: TrackX + at * data.scale,
						label: {
							text: last ? `${at} ${data.axis!.unit}` : `${at}`,
							x: TrackX + at * data.scale,
							y: lastRow + AxisHead + AxisTick + 13
						}
					};
				}),
				// the dashed lines rise from every moment of the axis through every row above it
				grid: Array.from({ length: data.axis.count }, (_, index) => ({
					x: TrackX + index * data.axis!.every * data.scale,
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
