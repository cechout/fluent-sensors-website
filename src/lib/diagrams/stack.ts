// the layout of a layered diagram: bands from top to bottom, a ruler of band names down the left, the
// boxes of a band side by side in columns, and a membrane wherever the drawing crosses from one territory
// into the next
//
// a box can cover more than one band, which is how a thing that lives on both sides of a membrane is drawn
// as the one thing it is; it then carries a second note that starts under the crossing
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
	region?: string; // the territory heading above that name
	note?: string; // one short line under it
}

export interface StackBox {
	id: string;
	band: string;
	column: number;
	span?: number; // columns covered, one by default
	bands?: number; // bands covered downward, one by default
	label: string;
	note?: string;
	noteBelow?: string; // the note of the last band covered, for a box that crosses a membrane
	territory: Territory;
	accent?: boolean; // on the path the text beside the drawing is explaining
}

// the line under a band; the names on either side are optional, since a membrane between two bands the
// ruler already names needs no second set of names
export interface StackMembrane {
	after: string;
	above?: string;
	below?: string;
}

export interface StackEdge {
	from: string;
	to: string;
	label?: string;
	accent?: boolean;
}

// several boxes into one, drawn as a comb: a stub out of each of them onto a shared line, and one head
// into the target; it says that the target serves all of them without drawing a head per box
export interface StackBundle {
	from: string[];
	to: string;
	accent?: boolean;
}

// one frame type and what it means, drawn at the foot
export interface StackLegendItem {
	territory: Territory;
	label: string;
}

export interface StackData {
	title: string; // read out in place of the drawing
	description: string;
	columns: number;
	columnWidth?: number; // narrower than the default for a drawing with many columns
	bands: StackBand[];
	boxes: StackBox[];
	membranes?: StackMembrane[];
	edges?: StackEdge[];
	bundles?: StackBundle[];
	legend?: StackLegendItem[];
}

// === metrics ===

// in px; the character budgets follow from the type sizes the diagram styles set
const FramePad = 8;
const RulerWidth = 126;
const RulerGap = 16;
const DefaultColumnWidth = 158;
const ColumnGap = 14;
const BoxPadX = 12;
const BoxPadY = 11;
const LabelLine = 18; // 14px label
const NoteLine = 15; // 12px note
const NoteGap = 3;
const BandGap = 40;
const MembraneGap = 62; // a band followed by a membrane needs room for the line and its two names
const RegionLine = 16; // the territory heading above a band name
const RegionBaseline = 12;
const RulerLabelBaseline = 14;
const RulerRuleY = 20; // the short rule under a band name
const RulerNoteGap = 6;
const ArrowLength = 7;
const ArrowHalfWidth = 4;
const EdgeRadius = 9;
const EdgeLabelCharWidth = 5.6; // 11px
const EdgeLabelHeight = 16;
const MembraneNameGap = 5;
const LegendHead = 30; // between the last band and the legend
const LegendSwatchWidth = 26;
const LegendSwatchHeight = 15;
const LegendTextGap = 9;
const LegendItemGap = 26;
const LegendLine = 22;

const TrackX = FramePad + RulerWidth + RulerGap;

// === the laid out drawing ===

export interface PlacedBox extends StackBox {
	x: number;
	y: number;
	width: number;
	height: number;
	labelLines: TextLine[];
	noteLines: TextLine[];
	belowLines: TextLine[];
}

export interface PlacedBand {
	id: string;
	region: TextLine | null;
	label: TextLine;
	noteLines: TextLine[];
	ruleY: number;
}

export interface PlacedMembrane {
	y: number;
	x1: number;
	x2: number;
	above: TextLine | null;
	below: TextLine | null;
}

export interface PlacedStackEdge extends StackEdge {
	path: string;
	arrow: string;
	labelX: number;
	labelY: number;
	labelBox: { x: number; y: number; width: number; height: number };
}

export interface PlacedBundle {
	id: string;
	path: string;
	arrow: string;
	accent: boolean;
}

export interface PlacedLegendItem {
	territory: Territory;
	x: number;
	y: number;
	width: number;
	height: number;
	label: TextLine;
}

export interface StackLayout {
	width: number;
	height: number;
	bands: PlacedBand[];
	boxes: PlacedBox[];
	membranes: PlacedMembrane[];
	edges: PlacedStackEdge[];
	bundles: PlacedBundle[];
	legend: PlacedLegendItem[];
}

// stacks the bands top to bottom; a box is as wide as the columns it spans, and a band is as tall as the
// taller of its own boxes and its block in the ruler, with the shorter boxes centred in it
export function layoutStack(data: StackData): StackLayout {
	const columnWidth = data.columnWidth ?? DefaultColumnWidth;
	const trackWidth = data.columns * columnWidth + (data.columns - 1) * ColumnGap;
	const width = TrackX + trackWidth + FramePad;
	const membraneAfter = new Map((data.membranes ?? []).map((line) => [line.after, line]));
	const order = new Map(data.bands.map((band, index) => [band.id, index]));
	const rulerChars = Math.floor(RulerWidth / NoteCharWidth);

	const sized = data.boxes.map((box) => {
		const boxWidth = box.span && box.span > 1 ? columnsWidth(box.span, columnWidth) : columnWidth;
		const labelChars = Math.floor((boxWidth - 2 * BoxPadX) / LabelCharWidth);
		const noteChars = Math.floor((boxWidth - 2 * BoxPadX) / NoteCharWidth);
		const labelLines = wrap(box.label, labelChars);
		const noteLines = box.note ? wrap(box.note, noteChars) : [];
		const belowLines = box.noteBelow ? wrap(box.noteBelow, noteChars) : [];
		// what the box needs above the crossing, and what it needs below it; a box in one band only needs
		// the sum of the two
		const aboveHeight =
			BoxPadY +
			labelLines.length * LabelLine +
			(noteLines.length ? NoteGap + noteLines.length * NoteLine : 0) +
			BoxPadY;
		const belowHeight = belowLines.length * NoteLine + 2 * BoxPadY;
		return { box, boxWidth, labelLines, noteLines, belowLines, aboveHeight, belowHeight };
	});

	// the ruler block of a band is as tall as the lines it carries, so a band with a territory heading
	// does not have its name run into the band above
	const rulerHeights = data.bands.map((band) => {
		const noteCount = band.note ? wrap(band.note, rulerChars).length : 0;
		return (
			(band.region ? RegionLine : 0) +
			LabelLine +
			(noteCount ? RulerNoteGap + noteCount * NoteLine : 0) +
			BoxPadY
		);
	});

	const heights = data.bands.map((band, index) => {
		const own = sized.filter((entry) => entry.box.band === band.id && (entry.box.bands ?? 1) === 1);
		return Math.max(rulerHeights[index], ...own.map((entry) => entry.aboveHeight), 0);
	});

	// a box that covers several bands grows the first and the last of them if they are too short for the
	// halves of its text; growing never shrinks anything, so one pass settles it
	for (const entry of sized) {
		const count = entry.box.bands ?? 1;
		if (count < 2) continue;
		const first = order.get(entry.box.band);
		if (first === undefined) continue;
		const last = Math.min(first + count - 1, heights.length - 1);
		heights[first] = Math.max(heights[first], entry.aboveHeight);
		heights[last] = Math.max(heights[last], entry.belowHeight);
	}

	const gaps = data.bands.map((band) => (membraneAfter.has(band.id) ? MembraneGap : BandGap));
	const tops: number[] = [];
	let cursor = FramePad;
	for (let index = 0; index < heights.length; index++) {
		tops[index] = cursor;
		cursor += heights[index] + gaps[index];
	}
	const bottom = tops[tops.length - 1] + heights[heights.length - 1];

	const bands: PlacedBand[] = [];
	const boxes: PlacedBox[] = [];
	const membranes: PlacedMembrane[] = [];

	data.bands.forEach((band, index) => {
		const top = tops[index];
		let line = top;
		const region = band.region
			? { text: band.region, x: FramePad, y: line + RegionBaseline }
			: null;
		if (band.region) line += RegionLine;
		const label = { text: band.label, x: FramePad, y: line + RulerLabelBaseline };
		const ruleY = line + RulerRuleY;
		line += LabelLine + RulerNoteGap;
		bands.push({
			id: band.id,
			region,
			label,
			noteLines: band.note
				? wrap(band.note, rulerChars).map((text, row) => ({
						text,
						x: FramePad,
						y: line + row * NoteLine + 11
					}))
				: [],
			ruleY
		});

		const membrane = membraneAfter.get(band.id);
		if (membrane) {
			const lineY = top + heights[index] + MembraneGap / 2;
			membranes.push({
				y: lineY,
				x1: FramePad,
				x2: width - FramePad,
				above: membrane.above
					? { text: membrane.above, x: width - FramePad, y: lineY - MembraneNameGap }
					: null,
				below: membrane.below
					? { text: membrane.below, x: width - FramePad, y: lineY + MembraneNameGap + 10 }
					: null
			});
		}
	});

	for (const entry of sized) {
		const first = order.get(entry.box.band);
		if (first === undefined) continue;
		const count = entry.box.bands ?? 1;
		const last = Math.min(first + count - 1, heights.length - 1);
		const x = TrackX + entry.box.column * (columnWidth + ColumnGap);
		const y = tops[first];
		const height = tops[last] + heights[last] - y;

		// a box in one band has its text centred, so neighbours line up on both edges however much each of
		// them has to say; a box that crosses a membrane is pinned to the top instead, because the halves of
		// its text have to stay on their own side of the line
		const inset = count > 1 ? 0 : (heights[first] - entry.aboveHeight) / 2;
		const textTop = y + inset;
		const noteTop = textTop + BoxPadY + entry.labelLines.length * LabelLine + NoteGap;

		boxes.push({
			...entry.box,
			x,
			y,
			width: entry.boxWidth,
			height,
			labelLines: entry.labelLines.map((text, row) => ({
				text,
				x: x + BoxPadX,
				y: textTop + BoxPadY + row * LabelLine + 13
			})),
			noteLines: entry.noteLines.map((text, row) => ({
				text,
				x: x + BoxPadX,
				y: noteTop + row * NoteLine + 11
			})),
			belowLines: entry.belowLines.map((text, row) => ({
				text,
				x: x + BoxPadX,
				y: tops[last] + BoxPadY + row * NoteLine + 11
			}))
		});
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

	// a comb is one path with a subpath per stub, so it starts on the first box it gathers and ends at the
	// target; the stubs in between are what the boxes they leave hang on
	const bundles: PlacedBundle[] = [];
	for (const bundle of data.bundles ?? []) {
		const sources = bundle.from
			.map((id) => byId.get(id))
			.filter((box): box is PlacedBox => box !== undefined);
		const to = byId.get(bundle.to);
		if (sources.length < 2 || !to) continue;

		const foot = Math.max(...sources.map((box) => box.y + box.height));
		const busY = (foot + to.y) / 2;
		const xs = sources.map((box) => box.x + box.width / 2);
		const target = to.x + to.width / 2;
		const left = Math.min(...xs, target);
		const right = Math.max(...xs, target);

		const parts = [`M ${xs[0]} ${foot} V ${busY} H ${right}`];
		if (left < xs[0]) parts.push(`M ${xs[0]} ${busY} H ${left}`);
		for (const x of xs.slice(1)) parts.push(`M ${x} ${foot} V ${busY}`);
		parts.push(`M ${target} ${busY} V ${to.y - ArrowLength}`);

		bundles.push({
			id: `${bundle.from[0]}-${bundle.to}`,
			path: parts.join(' '),
			arrow: `${target},${to.y} ${target - ArrowHalfWidth},${to.y - ArrowLength} ${target + ArrowHalfWidth},${to.y - ArrowLength}`,
			accent: bundle.accent ?? false
		});
	}

	// the legend flows along the foot and wraps onto a second line rather than running off the drawing
	const legend: PlacedLegendItem[] = [];
	let legendX = FramePad;
	let legendY = bottom + LegendHead;
	for (const item of data.legend ?? []) {
		const itemWidth =
			LegendSwatchWidth + LegendTextGap + item.label.length * NoteCharWidth + LegendItemGap;
		if (legendX > FramePad && legendX + itemWidth > width - FramePad) {
			legendX = FramePad;
			legendY += LegendLine;
		}
		legend.push({
			territory: item.territory,
			x: legendX,
			y: legendY,
			width: LegendSwatchWidth,
			height: LegendSwatchHeight,
			label: {
				text: item.label,
				x: legendX + LegendSwatchWidth + LegendTextGap,
				y: legendY + LegendSwatchHeight - 3
			}
		});
		legendX += itemWidth;
	}

	const base = legend.length ? legendY + LegendSwatchHeight : bottom;
	return { width, height: base + FramePad, bands, boxes, membranes, edges, bundles, legend };
}

// === helpers ===

function columnsWidth(span: number, columnWidth: number) {
	return span * columnWidth + (span - 1) * ColumnGap;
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
