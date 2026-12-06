// the layout of a layered diagram: bands from top to bottom, a ruler of band names down the left, the
// boxes of a band side by side in columns, and a labelled membrane wherever the drawing crosses from one
// territory into the next
//
// the layout is computed here and not measured in the browser, so a prerendered page carries the finished
// drawing and shows it with no script at all

import { type TextLine, LabelCharWidth, NoteCharWidth, wrap } from '#lib/diagrams/text.ts';

// where a box lives; it picks the frame the box is drawn with rather than a fill colour, so the
// territories stay apart in both themes and the accent stays free for the path of a reading
export type Territory = 'silicon' | 'kernel' | 'foreign' | 'ours';

export interface StackBand {
	id: string;
	label: string; // the name in the ruler
	note?: string; // one short line under it
}

export interface StackBox {
	id: string;
	band: string;
	column: number;
	span?: number; // columns covered, one by default
	label: string;
	note?: string;
	territory: Territory;
	accent?: boolean; // on the path the text beside the drawing is explaining
}

// the line under a band, named on both sides: what is above it, what is below
export interface StackMembrane {
	after: string;
	above: string;
	below: string;
}

export interface StackEdge {
	from: string;
	to: string;
	label?: string;
	accent?: boolean;
}

export interface StackData {
	title: string; // read out in place of the drawing
	description: string;
	columns: number;
	bands: StackBand[];
	boxes: StackBox[];
	membranes?: StackMembrane[];
	edges?: StackEdge[];
}

// === metrics ===

// in px; the character budgets follow from the type sizes the diagram styles set
const FramePad = 8;
const RulerWidth = 126;
const RulerGap = 16;
const ColumnWidth = 158;
const ColumnGap = 14;
const BoxPadX = 12;
const BoxPadY = 11;
const LabelLine = 18; // 14px label
const NoteLine = 15; // 12px note
const NoteGap = 3;
const BandGap = 40;
const MembraneGap = 62; // a band followed by a membrane needs room for the line and its two names
const RulerLabelBaseline = 14;
const RulerNoteBaseline = 30;
const RulerRuleY = 20; // the short rule under a band name
const RulerRuleWidth = 28;
const ArrowLength = 7;
const ArrowHalfWidth = 4;
const EdgeRadius = 9;
const EdgeLabelCharWidth = 5.6; // 11px
const EdgeLabelHeight = 16;
const MembraneNameGap = 5;

const TrackX = FramePad + RulerWidth + RulerGap;

// === the laid out drawing ===

export interface PlacedBox extends StackBox {
	x: number;
	y: number;
	width: number;
	height: number;
	labelLines: TextLine[];
	noteLines: TextLine[];
}

export interface PlacedBand {
	id: string;
	label: TextLine;
	noteLines: TextLine[];
	ruleY: number;
}

export interface PlacedMembrane {
	y: number;
	x1: number;
	x2: number;
	above: TextLine;
	below: TextLine;
}

export interface PlacedStackEdge extends StackEdge {
	path: string;
	arrow: string;
	labelX: number;
	labelY: number;
	labelBox: { x: number; y: number; width: number; height: number };
}

export interface StackLayout {
	width: number;
	height: number;
	bands: PlacedBand[];
	boxes: PlacedBox[];
	membranes: PlacedMembrane[];
	edges: PlacedStackEdge[];
}

// stacks the bands top to bottom; a box is as wide as the columns it spans, and a band is as tall as its
// tallest box, with the shorter ones centred in it
export function layoutStack(data: StackData): StackLayout {
	const trackWidth = data.columns * ColumnWidth + (data.columns - 1) * ColumnGap;
	const width = TrackX + trackWidth + FramePad;
	const membraneAfter = new Map((data.membranes ?? []).map((line) => [line.after, line]));

	const sized = data.boxes.map((box) => {
		const boxWidth = columnsWidth(box.span ?? 1);
		const labelChars = Math.floor((boxWidth - 2 * BoxPadX) / LabelCharWidth);
		const noteChars = Math.floor((boxWidth - 2 * BoxPadX) / NoteCharWidth);
		const labelLines = wrap(box.label, labelChars);
		const noteLines = box.note ? wrap(box.note, noteChars) : [];
		const height =
			2 * BoxPadY +
			labelLines.length * LabelLine +
			(noteLines.length ? NoteGap + noteLines.length * NoteLine : 0);
		return { box, boxWidth, labelLines, noteLines, height };
	});

	const bands: PlacedBand[] = [];
	const boxes: PlacedBox[] = [];
	const membranes: PlacedMembrane[] = [];
	let y = FramePad;

	for (const band of data.bands) {
		const inBand = sized.filter((entry) => entry.box.band === band.id);
		const bandHeight = Math.max(...inBand.map((entry) => entry.height), 0);

		bands.push({
			id: band.id,
			label: { text: band.label, x: FramePad, y: y + RulerLabelBaseline },
			noteLines: band.note
				? wrap(band.note, Math.floor(RulerWidth / NoteCharWidth)).map((text, line) => ({
						text,
						x: FramePad,
						y: y + RulerNoteBaseline + line * NoteLine
					}))
				: [],
			ruleY: y + RulerRuleY
		});

		for (const entry of inBand) {
			const x = TrackX + entry.box.column * (ColumnWidth + ColumnGap);
			// every box of a band is as tall as the band; only its text is centred, so neighbours line up
			// on both edges however much each of them has to say
			const inset = (bandHeight - entry.height) / 2;
			const textTop = y + inset;
			const noteTop = textTop + BoxPadY + entry.labelLines.length * LabelLine + NoteGap;
			boxes.push({
				...entry.box,
				x,
				y,
				width: entry.boxWidth,
				height: bandHeight,
				labelLines: entry.labelLines.map((text, line) => ({
					text,
					x: x + BoxPadX,
					y: textTop + BoxPadY + line * LabelLine + 13
				})),
				noteLines: entry.noteLines.map((text, line) => ({
					text,
					x: x + BoxPadX,
					y: noteTop + line * NoteLine + 11
				}))
			});
		}

		y += bandHeight;

		const membrane = membraneAfter.get(band.id);
		if (membrane) {
			const lineY = y + MembraneGap / 2;
			membranes.push({
				y: lineY,
				x1: FramePad,
				x2: width - FramePad,
				above: { text: membrane.above, x: width - FramePad, y: lineY - MembraneNameGap },
				below: { text: membrane.below, x: width - FramePad, y: lineY + MembraneNameGap + 10 }
			});
			y += MembraneGap;
		} else {
			y += BandGap;
		}
	}

	const byId = new Map(boxes.map((box) => [box.id, box]));
	const edges: PlacedStackEdge[] = [];
	for (const edge of data.edges ?? []) {
		const from = byId.get(edge.from);
		const to = byId.get(edge.to);
		if (!from || !to) continue; // an edge naming a box that is not in the data is dropped

		const x1 = from.x + from.width / 2;
		const x2 = to.x + to.width / 2;
		const y1 = from.y + from.height;
		const y2 = to.y - ArrowLength;
		const midY = (y1 + to.y) / 2;

		edges.push({
			...edge,
			path: orthogonal(x1, y1, x2, y2, midY),
			arrow: `${x2},${to.y} ${x2 - ArrowHalfWidth},${y2} ${x2 + ArrowHalfWidth},${y2}`,
			...labelAt(edge.label, (x1 + x2) / 2, midY - 4)
		});
	}

	return { width, height: y - BandGap + FramePad, bands, boxes, membranes, edges };
}

// === helpers ===

function columnsWidth(span: number) {
	return span * ColumnWidth + (span - 1) * ColumnGap;
}

// the label of an edge and the plate under it, so the text stays readable over a line it crosses
function labelAt(label: string | undefined, x: number, y: number) {
	const width = (label?.length ?? 0) * EdgeLabelCharWidth + 10;
	return {
		labelX: x,
		labelY: y,
		labelBox: { x: x - width / 2, y: y - 11, width, height: EdgeLabelHeight }
	};
}

// out of the bottom of the source, sideways at the half way mark, into the top of the target
function orthogonal(x1: number, y1: number, x2: number, y2: number, midY: number) {
	if (Math.abs(x1 - x2) < 1) return `M ${x1} ${y1} V ${y2}`;

	const right = x2 > x1 ? 1 : -1;
	const radius = Math.min(EdgeRadius, Math.abs(x2 - x1) / 2, midY - y1, y2 - midY);
	return [
		`M ${x1} ${y1}`,
		`V ${midY - radius}`,
		`Q ${x1} ${midY} ${x1 + right * radius} ${midY}`,
		`H ${x2 - right * radius}`,
		`Q ${x2} ${midY} ${x2} ${midY + radius}`,
		`V ${y2}`
	].join(' ');
}
