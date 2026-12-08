// the layout of a layered diagram: bands from top to bottom, a ruler of band names down the left, the
// boxes of a band side by side in columns, and a membrane wherever the drawing crosses from one territory
// into the next
//
// one box is one thing at the level the drawing works at, and it stands in one band; a thing with a half
// on each side of a membrane belongs in a drawing one level further down, not in two boxes here
//
// the layout is computed here and not measured in the browser, so a prerendered page carries the finished
// drawing and shows it with no script at all

import { type TextLine, LabelCharWidth, NoteCharWidth, wrap } from '#lib/diagrams/text.ts';

// what a box is to the app, which is the one thing the frame carries; where it runs is the ruler down the
// left, so the frame does not say that a second time
// filled means it is in our process, and a dashed edge on a filled box means the code in it is not ours
export type Territory = 'outside' | 'in-process' | 'ours';

export interface StackBand {
	id: string;
	label: string; // the name in the ruler
	region?: string[]; // the territory heading above that name, a line each; it is short enough that a
	// greedy wrap breaks it in the wrong place, so the lines are given rather than computed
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

// the one thing that is true of every arrow, written down the right edge; it stands outside the track,
// in the margin the page lets the drawing hang into, so it costs the drawing no width
export interface StackRail {
	label: string;
}

export interface StackData {
	title: string; // read out in place of the drawing
	description: string;
	columns: number;
	columnWidth?: number; // narrower than the default for a drawing with many columns
	columnGap?: number; // tighter than the default where the columns have to be narrow
	// build the drawing to exactly this width rather than letting its width fall out of its contents, so
	// it fits a text column at the size its type was drawn for instead of being scaled down into one
	fitWidth?: number;
	ruler?: 'side' | 'top'; // where the band names go; beside the bands by default
	bands: StackBand[];
	boxes: StackBox[];
	membranes?: StackMembrane[];
	edges?: StackEdge[];
	bundles?: StackBundle[];
	legend?: StackLegendItem[];
	rail?: StackRail;
}

// === metrics ===

// in px; the character budgets follow from the type sizes the diagram styles set
const FramePad = 8;
const RulerWidth = 126;
const RulerGap = 16;
const RulerClear = 12; // the ruler keeps this much short of its own width, clear of the first column
const DefaultColumnWidth = 158;
const ColumnGap = 14;
const BoxPadX = 12;
const BoxPadY = 11;
const LabelLine = 18; // 14px label
const NoteLine = 15; // 12px note
const NoteGap = 3;
const BandGap = 40;
const MembraneGap = 62; // a band followed by a membrane needs room for the line and its two names
const RegionLine = 15; // one line of the territory heading above a band name
const RegionBaseline = 11;
const RulerLabelBaseline = 14;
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
const RailGap = 20; // between the right edge of the track and the rail
const RailLabelGap = 14; // between the rail and the label turned on its side beside it
const RailWidth = RailGap + RailLabelGap + 12;
const TopRulerHeight = 30; // the line a band name takes when it sits over its band instead of beside it
const RegionCharWidth = 7.1; // 11px semibold with its letter spacing, which is all caps throughout
const LaneCharWidth = 7; // 12px semibold with its letter spacing
const RulerRunGap = 12; // between the runs of a band name that sits on one line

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
	regionLines: TextLine[];
	label: TextLine;
	noteLines: TextLine[];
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

export interface PlacedRail {
	x: number;
	y1: number;
	y2: number;
	arrow: string;
	label: TextLine;
}

export interface StackLayout {
	width: number;
	height: number;
	// the run of the drawing the page lines its text column up with: the columns of a drawing that lets
	// its ruler hang out to the left, the whole of a fitted one, which has nothing hanging out
	align: { lead: number; run: number };
	bands: PlacedBand[];
	boxes: PlacedBox[];
	membranes: PlacedMembrane[];
	edges: PlacedStackEdge[];
	bundles: PlacedBundle[];
	legend: PlacedLegendItem[];
	rail: PlacedRail | null;
}

// stacks the bands top to bottom; a box is as wide as the columns it spans, and a band is as tall as the
// taller of its own boxes and its block in the ruler, with the shorter boxes centred in it
export function layoutStack(data: StackData): StackLayout {
	const columnGap = data.columnGap ?? ColumnGap;
	const onTop = data.ruler === 'top';
	// a fitted drawing is built to the width it is given and keeps nothing of it for a side frame, so its
	// track is the whole of it and the page lines the boxes up with its text without scaling anything
	const sidePad = data.fitWidth ? 0 : FramePad;
	const railWidth = data.rail ? RailWidth : 0;
	const trackX = sidePad + (onTop ? 0 : RulerWidth + RulerGap);
	const columnWidth = data.fitWidth
		? (data.fitWidth - trackX - railWidth - sidePad - (data.columns - 1) * columnGap) /
			data.columns
		: (data.columnWidth ?? DefaultColumnWidth);
	const trackWidth = data.columns * columnWidth + (data.columns - 1) * columnGap;
	const trackRight = trackX + trackWidth;
	const width = data.fitWidth ?? trackRight + railWidth + sidePad;
	const membraneAfter = new Map((data.membranes ?? []).map((line) => [line.after, line]));
	const order = new Map(data.bands.map((band, index) => [band.id, index]));
	const rulerChars = Math.floor((RulerWidth - RulerClear) / NoteCharWidth);

	const sized = data.boxes.map((box) => {
		const boxWidth =
			box.span && box.span > 1 ? columnsWidth(box.span, columnWidth, columnGap) : columnWidth;
		const labelChars = Math.floor((boxWidth - 2 * BoxPadX) / LabelCharWidth);
		const noteChars = Math.floor((boxWidth - 2 * BoxPadX) / NoteCharWidth);
		const labelLines = wrap(box.label, labelChars);
		const noteLines = box.note ? wrap(box.note, noteChars) : [];
		const textHeight =
			BoxPadY +
			labelLines.length * LabelLine +
			(noteLines.length ? NoteGap + noteLines.length * NoteLine : 0) +
			BoxPadY;
		return { box, boxWidth, labelLines, noteLines, textHeight };
	});

	// the ruler block of a band is as tall as the lines it carries, so a band with a territory heading
	// does not have its name run into the band above
	const rulerHeights = data.bands.map((band) => {
		if (onTop) return 0; // a name over its band takes a line of its own and none of the bands height
		const noteCount = band.note ? wrap(band.note, rulerChars).length : 0;
		return (
			(band.region?.length ?? 0) * RegionLine +
			LabelLine +
			(noteCount ? RulerNoteGap + noteCount * NoteLine : 0) +
			BoxPadY
		);
	});

	const heights = data.bands.map((band, index) => {
		const own = sized.filter((entry) => entry.box.band === band.id);
		return Math.max(rulerHeights[index], ...own.map((entry) => entry.textHeight), 0);
	});

	const gaps = data.bands.map((band) => (membraneAfter.has(band.id) ? MembraneGap : BandGap));
	const headroom = onTop ? TopRulerHeight : 0;
	const tops: number[] = [];
	let cursor = FramePad + headroom;
	for (let index = 0; index < heights.length; index++) {
		tops[index] = cursor;
		cursor += heights[index] + gaps[index] + headroom;
	}
	const bottom = tops[tops.length - 1] + heights[heights.length - 1];

	const bands: PlacedBand[] = [];
	const boxes: PlacedBox[] = [];
	const membranes: PlacedMembrane[] = [];

	data.bands.forEach((band, index) => {
		const top = tops[index];
		bands.push(onTop ? laidOverBand(band, trackX, top) : laidBesideBand(band, top, rulerChars));

		const membrane = membraneAfter.get(band.id);
		if (membrane) {
			const lineY = top + heights[index] + MembraneGap / 2;
			membranes.push({
				y: lineY,
				x1: sidePad,
				x2: trackRight,
				above: membrane.above
					? { text: membrane.above, x: trackRight, y: lineY - MembraneNameGap }
					: null,
				below: membrane.below
					? { text: membrane.below, x: trackRight, y: lineY + MembraneNameGap + 10 }
					: null
			});
		}
	});

	for (const entry of sized) {
		const index = order.get(entry.box.band);
		if (index === undefined) continue;
		const x = trackX + entry.box.column * (columnWidth + columnGap);
		const y = tops[index];
		const height = heights[index];

		// every box fills its band and has its text centred in it, so neighbours line up on both edges
		// however much each of them has to say
		const textTop = y + (height - entry.textHeight) / 2;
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
		const target = to.x + to.width / 2;
		const stop = to.y - ArrowLength;

		// one routed line per box, all of them turning at the same height and dropping down the same
		// line into the target; where they run together they draw over each other, which is the bus
		const parts = sources.map((box) =>
			orthogonal(box.x + box.width / 2, box.y + box.height, target, stop, busY)
		);

		bundles.push({
			id: `${bundle.from[0]}-${bundle.to}`,
			path: parts.join(' '),
			arrow: `${target},${to.y} ${target - ArrowHalfWidth},${stop} ${target + ArrowHalfWidth},${stop}`,
			accent: bundle.accent ?? false
		});
	}

	// the legend flows along the foot and wraps onto a second line rather than running off the drawing; it
	// starts at the track and not at the frame, so it lines up with the boxes and with the caption below
	const legend: PlacedLegendItem[] = [];
	let legendX = trackX;
	let legendY = bottom + LegendHead;
	for (const item of data.legend ?? []) {
		const itemWidth =
			LegendSwatchWidth + LegendTextGap + item.label.length * NoteCharWidth + LegendItemGap;
		if (legendX > trackX && legendX + itemWidth > trackRight) {
			legendX = trackX;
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

	// the rail runs the whole height of the bands and ends in a head, so the direction is read off the
	// drawing and not out of a sentence under it
	const railX = trackRight + RailGap;
	const rail = data.rail
		? {
				x: railX,
				y1: FramePad,
				y2: bottom - ArrowLength,
				arrow: `${railX},${bottom} ${railX - ArrowHalfWidth},${bottom - ArrowLength} ${railX + ArrowHalfWidth},${bottom - ArrowLength}`,
				label: {
					text: data.rail.label,
					x: railX + RailLabelGap,
					y: (FramePad + bottom) / 2
				}
			}
		: null;

	const base = legend.length ? legendY + LegendSwatchHeight : bottom;
	return {
		width,
		height: base + FramePad,
		align: data.fitWidth ? { lead: 0, run: width } : { lead: trackX, run: trackWidth },
		bands,
		boxes,
		membranes,
		edges,
		bundles,
		legend,
		rail
	};
}

// === helpers ===

function columnsWidth(span: number, columnWidth: number, columnGap: number) {
	return span * columnWidth + (span - 1) * columnGap;
}

// the band name beside its band, a block of its own in the ruler down the left
function laidBesideBand(band: StackBand, top: number, rulerChars: number): PlacedBand {
	let line = top;
	const regionLines = (band.region ?? []).map((text, row) => ({
		text,
		x: FramePad,
		y: line + row * RegionLine + RegionBaseline
	}));
	line += regionLines.length * RegionLine;
	const label = { text: band.label, x: FramePad, y: line + RulerLabelBaseline };
	line += LabelLine + RulerNoteGap;
	return {
		id: band.id,
		regionLines,
		label,
		noteLines: band.note
			? wrap(band.note, rulerChars).map((text, row) => ({
					text,
					x: FramePad,
					y: line + row * NoteLine + 11
				}))
			: []
	};
}

// the band name over its band, the territory heading, the name and the note on one line; that line is
// empty to the right whatever it says, so none of it costs the drawing any width
function laidOverBand(band: StackBand, trackX: number, top: number): PlacedBand {
	const y = top - TopRulerHeight + 12;
	const region = (band.region ?? []).join(' ');
	let at = trackX;
	const regionLines = region ? [{ text: region, x: at, y }] : [];
	if (region) at += region.length * RegionCharWidth + RulerRunGap;
	const label = { text: band.label, x: at, y };
	at += band.label.length * LaneCharWidth + RulerRunGap;
	return {
		id: band.id,
		regionLines,
		label,
		noteLines: band.note ? [{ text: band.note, x: at, y }] : []
	};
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
