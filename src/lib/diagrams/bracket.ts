// the layout of a bracket diagram: a list of rows, a brace holding each group of them together
//
// rows are one line each, so a label and a note have to fit their column; the diagram is meant for short
// pairs (a part and where it is read from), not for running text

import { type TextLine, NoteCharWidth, lay } from '#lib/diagrams/text.ts';

export interface BracketRow {
	label: string;
	note?: string;
}

export interface BracketGroup {
	label: string;
	note?: string;
	accent?: boolean; // the group the text beside the drawing is about
	rows: BracketRow[];
}

export interface BracketData {
	title: string; // read out in place of the drawing
	description: string;
	groups: BracketGroup[];
}

// === metrics ===

// in px
const FramePad = 8;
const GroupWidth = 150;
const BraceGap = 14;
const BraceWidth = 16;
const LabelWidth = 116;
const NoteWidth = 296;
const RowHeight = 30;
const RowBaseline = 20;
const GroupGap = 20;
const GroupLine = 17; // 13px group label
const GroupNoteLine = 15; // 12px group note
const GroupNoteGap = 4;
const BraceRadius = 7;
const BraceInset = 4; // the brace stops short of the first and last row, so it reads as a bracket

const BraceX = FramePad + GroupWidth + BraceGap;
const LabelX = BraceX + BraceWidth + BraceGap;
const NoteX = LabelX + LabelWidth;
const Width = NoteX + NoteWidth + FramePad;

// === the laid out drawing ===

export interface PlacedBracketRow {
	label: TextLine;
	note: TextLine | null;
	rule: { x1: number; x2: number; y: number } | null;
}

export interface PlacedBracketGroup {
	accent: boolean;
	labelLines: TextLine[];
	noteLines: TextLine[];
	brace: string;
	rows: PlacedBracketRow[];
}

export interface BracketLayout {
	width: number;
	height: number;
	groups: PlacedBracketGroup[];
}

// stacks the groups top to bottom; the heading of a group is centred against its own rows
export function layoutBracket(data: BracketData): BracketLayout {
	const groupChars = Math.floor(GroupWidth / 6.8); // 13px semibold
	const groupNoteChars = Math.floor(GroupWidth / NoteCharWidth);

	const groups: PlacedBracketGroup[] = [];
	let y = FramePad;

	for (const group of data.groups) {
		const height = group.rows.length * RowHeight;

		const rows = group.rows.map((row, index) => {
			const top = y + index * RowHeight;
			return {
				label: { text: row.label, x: LabelX, y: top + RowBaseline },
				note: row.note ? { text: row.note, x: NoteX, y: top + RowBaseline } : null,
				rule:
					index < group.rows.length - 1
						? { x1: LabelX, x2: Width - FramePad, y: top + RowHeight }
						: null
			};
		});

		// the heading block, centred against the rows it belongs to
		const labelCount = Math.max(1, Math.ceil(group.label.length / groupChars));
		const noteCount = group.note ? Math.ceil(group.note.length / groupNoteChars) : 0;
		const blockHeight =
			labelCount * GroupLine + (noteCount ? GroupNoteGap + noteCount * GroupNoteLine : 0);
		const blockTop = y + (height - blockHeight) / 2;

		const labelLines = lay(group.label, groupChars, FramePad, blockTop, GroupLine, 13);
		const noteLines = group.note
			? lay(
					group.note,
					groupNoteChars,
					FramePad,
					blockTop + labelLines.length * GroupLine + GroupNoteGap,
					GroupNoteLine,
					11
				)
			: [];

		groups.push({
			accent: group.accent ?? false,
			labelLines,
			noteLines,
			brace: brace(y + BraceInset, height - 2 * BraceInset),
			rows
		});

		y += height + GroupGap;
	}

	return { width: Width, height: y - GroupGap + FramePad, groups };
}

// === helpers ===

// a square bracket opening to the right, the rows it holds standing beside it
function brace(top: number, height: number) {
	const right = BraceX + BraceWidth;
	const bottom = top + height;
	return [
		`M ${right} ${top}`,
		`H ${BraceX + BraceRadius}`,
		`Q ${BraceX} ${top} ${BraceX} ${top + BraceRadius}`,
		`V ${bottom - BraceRadius}`,
		`Q ${BraceX} ${bottom} ${BraceX + BraceRadius} ${bottom}`,
		`H ${right}`
	].join(' ');
}
