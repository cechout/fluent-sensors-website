// the layout of a time diagram: rows on a shared time axis, each a run of blocks whose width is how
// long they took
//
// it carries two shapes: a cadence row, which is nothing but ticks side by side so their spacing can be
// compared, and an anatomy row, where the blocks are named and moments and spans are marked on them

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

export interface TimeRow {
	label: string;
	segments: TimeSegment[];
	note?: string; // the caption to the right of the row
	marks?: TimeMark[];
	span?: TimeSpan;
	accent?: boolean; // the row the text beside the drawing is about
}

export interface TimeData {
	title: string; // read out in place of the drawing
	description: string;
	scale: number; // px per ms
	rows: TimeRow[];
}

// === metrics ===

// in px
const FramePad = 8;
const LabelWidth = 104;
const NoteGap = 18;
const NoteWidth = 260;
const NoteLine = 16;
const NoteBaseline = 12;
const BarHeight = 22;
const RowGap = 12;
const MarkHead = 18; // the room a row with marks takes above the bar
const MarkFoot = 6; // how far a mark reaches below the bar
const SpanHead = 10; // between the bar and the span under it
const SpanFoot = 20;
const LabelBaseline = 15; // of a 14px row label against the bar top
const InsideBaseline = 15; // of an 11px label inside a block

const MarkOverhang = 92; // room for a mark label centred on the last moment of the axis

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

export interface PlacedTimeRow {
	accent: boolean;
	label: TextLine;
	noteLines: TextLine[];
	blocks: PlacedBlock[];
	marks: PlacedMark[];
	span: PlacedSpan | null;
	barTop: number;
}

export interface TimeLayout {
	width: number;
	height: number;
	rows: PlacedTimeRow[];
}

// stacks the rows top to bottom; every row starts at the same x, so their lengths compare by eye
export function layoutTime(data: TimeData): TimeLayout {
	const longest = Math.max(
		...data.rows.map((row) => row.segments.reduce((sum, part) => sum + part.length, 0))
	);
	const trackWidth = longest * data.scale;
	// the note column is only reserved when a row carries one; without it the drawing still needs room
	// for the mark label that hangs over the end of the axis
	const hasNote = data.rows.some((row) => row.note);
	const width = TrackX + trackWidth + (hasNote ? NoteGap + NoteWidth + FramePad : MarkOverhang);

	const rows: PlacedTimeRow[] = [];
	let y = FramePad;

	for (const row of data.rows) {
		const barTop = y + (row.marks?.length ? MarkHead : 0);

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
						? {
								text: part.label,
								x: x + blockWidth / 2,
								y: barTop + InsideBaseline
							}
						: null
			};
		});

		const marks = (row.marks ?? []).map((mark) => ({
			x: TrackX + mark.at * data.scale,
			y1: barTop - MarkHead + 6,
			y2: barTop + BarHeight + MarkFoot,
			label: { text: mark.label, x: TrackX + mark.at * data.scale, y: barTop - MarkHead + 2 }
		}));

		const spanY = barTop + BarHeight + SpanHead;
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
		const noteChars = Math.floor(NoteWidth / NoteCharWidth);
		const noteCount = row.note ? Math.ceil(row.note.length / noteChars) : 0;
		const noteLines = row.note
			? lay(
					row.note,
					noteChars,
					TrackX + trackWidth + NoteGap,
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
			span,
			barTop
		});

		const content = Math.max(BarHeight, noteLines.length * NoteLine);
		y = barTop + content + (row.span ? SpanHead + SpanFoot : 0) + RowGap;
	}

	return { width, height: y - RowGap + FramePad, rows };
}
