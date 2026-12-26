// the layout of a layered diagram: bands from top to bottom, a ruler of band names down the left, the
// boxes of a band side by side in columns, and a membrane wherever the drawing crosses from one territory
// into the next
//
// one box is one thing at the level the drawing works at, and it stands in one band; a thing with a half
// on each side of a membrane belongs in a drawing one level further down, not in two boxes here
//
// the layout is computed here and not measured in the browser, so a prerendered page carries the finished
// drawing and shows it with no script at all

import type { DiagramStyle } from '#lib/diagrams/style.ts';
import { type TextLine, type Typesetter, typeset } from '#lib/diagrams/text.ts';
import { laidHeading } from '#lib/diagrams/heading.ts';

// what a box is to the app, which is the one thing the frame carries; where it runs is the ruler down the
// left, so the frame does not say that a second time
// filled means it is in our process, and a dashed edge on a filled box means the code in it is not ours
// what the frame of a box says: whether the thing is hardware at all, and for code, whose it is and
// whether it runs in our process; hardware is square, everything else is rounded
export type Territory = 'hardware' | 'outside' | 'in-process' | 'ours';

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
	// what the box keeps, one tag each; a box with chips is a container: its label stands in a bar of its
	// own over them, so the frame says what the thing is and the inside says what stays in it, and the
	// arrow into it lands on the bar rather than on what it holds
	// a chip of ours among a hosts own says so in the accent, which is how the widget is found between
	// the parts of the taskbar that Windows put there
	chips?: (string | StackChip)[];
	// a container named after a class says in its bar what that class is, a line under the name; the note
	// of a container stands at its foot and is about what it keeps
	subtitle?: string;
	// what another box puts into this one: a tag in the accent, in the bar under the name and so above the
	// rule; what stands under the rule is the containers own, and the two are never mixed in one row
	guest?: string;
}

export interface StackChip {
	text: string;
	accent?: boolean;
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
	title: string; // read out in place of the drawing; what it says instead stands with the text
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
// one thing a container keeps; a tag rather than a box, so a row of them reads as contents and not as
// five more boxes
const ChipPadX = 6;
const ChipHeight = 18;
const ChipGap = 4; // between two chips, and between two rows of them
const ChipTop = 10; // between the bar of a container and the first row of what it keeps
const GuestGap = 5; // between the name of a container and the tag of what is put into it
const ChipNoteGap = 12; // between the chips and the line that says what one of them is
const BandGap = 40;
const MembraneGap = 62; // a band followed by a membrane needs room for the line and its two names
const RegionLine = 15; // one line of the territory heading above a band name
const RegionBaseline = 11;
const RulerLabelBaseline = 14;
const RulerNoteGap = 6;
const ArrowLength = 7;
const ArrowHalfWidth = 4;
const EdgeRadius = 9;
const TurnClear = 8; // a line that turns this close to a membrane would run along it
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
const RulerRunGap = 12; // between the runs of a band name that sits on one line

// === the laid out drawing ===

export interface PlacedChip {
	x: number;
	y: number;
	width: number;
	height: number;
	accent: boolean;
	label: TextLine;
}

export interface PlacedBox extends StackBox {
	x: number;
	y: number;
	width: number;
	height: number;
	labelLines: TextLine[];
	subtitleLines: TextLine[];
	guestTag: PlacedChip | null; // what another box puts into this one, in the bar of a container
	noteLines: TextLine[];
	titleRule: number | null; // a container: the y of the line that closes the bar its label stands in
	tags: PlacedChip[];
}

export interface PlacedBand {
	id: string;
	regionLines: TextLine[];
	label: TextLine;
	noteLines: TextLine[];
	// the mark that opens a name standing over its band; a name beside its band stands in the margin,
	// where nothing crosses it, and has none
	mark: { x: number; y: number; width: number; height: number } | null;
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
// taller of its own boxes and its block in the ruler, with the text of a shorter box at its top
export function layoutStack(data: StackData, style: DiagramStyle = 'fluent'): StackLayout {
	const type = typeset(style);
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
	const rulerBox = RulerWidth - RulerClear;

	const measured = data.boxes.map((box) => {
		const boxWidth =
			box.span && box.span > 1 ? columnsWidth(box.span, columnWidth, columnGap) : columnWidth;
		const inside = boxWidth - 2 * BoxPadX;
		const labelLines = type.wrap(box.label, inside, type.size.label);
		const noteLines = box.note ? type.wrap(box.note, inside, type.size.note) : [];
		// a chip list that is there but empty still makes a container, and an empty body is the statement:
		// this one keeps nothing
		const holds = box.chips !== undefined;
		const subtitleLines =
			holds && box.subtitle ? type.wrap(box.subtitle, inside, type.size.note) : [];
		const chipRows = box.chips ? packedChips(box.chips, inside, type) : [];
		const chipsHeight = chipRows.length
			? ChipTop + chipRows.length * (ChipHeight + ChipGap) - ChipGap
			: 0;
		return {
			box,
			boxWidth,
			labelLines,
			subtitleLines,
			noteLines,
			holds,
			chipRows,
			chipsHeight
		};
	});

	// the bar of a container is as tall as the longest name in its band, so the bars of neighbours close
	// on one line and what they hold starts at the same height
	const titleHeights = new Map<string, number>();
	for (const entry of measured) {
		if (!entry.holds) continue;
		const subtitle = entry.subtitleLines.length
			? NoteGap + entry.subtitleLines.length * NoteLine
			: 0;
		const guest = entry.box.guest ? GuestGap + ChipHeight : 0;
		const own = BoxPadY + entry.labelLines.length * LabelLine + subtitle + guest + BoxPadY;
		titleHeights.set(entry.box.band, Math.max(titleHeights.get(entry.box.band) ?? 0, own));
	}

	const sized = measured.map((entry) => {
		// a container is measured as a bar with its name and a body with what it keeps, one under the
		// other; every other box is one block of text at the top of its band
		const titleHeight = entry.holds ? (titleHeights.get(entry.box.band) ?? 0) : 0;
		const textHeight = entry.holds
			? titleHeight +
				entry.chipsHeight +
				(entry.noteLines.length ? ChipNoteGap + entry.noteLines.length * NoteLine : 0) +
				BoxPadY
			: BoxPadY +
				entry.labelLines.length * LabelLine +
				(entry.noteLines.length ? NoteGap + entry.noteLines.length * NoteLine : 0) +
				BoxPadY;
		return { ...entry, titleHeight, textHeight };
	});

	// the ruler block of a band is as tall as the lines it carries, so a band with a territory heading
	// does not have its name run into the band above
	const rulerHeights = data.bands.map((band) => {
		if (onTop) return 0; // a name over its band takes a line of its own and none of the bands height
		const noteCount = band.note ? type.wrap(band.note, rulerBox, type.size.note).length : 0;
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
		bands.push(
			onTop ? laidOverBand(band, trackX, top) : laidBesideBand(band, top, rulerBox, type)
		);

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

		// every box fills its band and starts its text at the top, so neighbours line up on both edges and
		// their names stand on one line however much each of them has to say
		const holds = entry.holds;
		// a containers bar sits at the top and the line that says what one chip is at the foot, so the
		// five of them can be read against each other on one line
		const noteTop = holds
			? y + height - BoxPadY - entry.noteLines.length * NoteLine
			: y + BoxPadY + entry.labelLines.length * LabelLine + NoteGap;

		// the last line of the bar, so it closes on the rule with the same padding a name does
		let guestTag: PlacedChip | null = null;
		if (holds && entry.box.guest) {
			const guestWidth = chipWidth(entry.box.guest, type);
			const guestY = y + entry.titleHeight - BoxPadY - ChipHeight;
			guestTag = {
				x: x + BoxPadX,
				y: guestY,
				width: guestWidth,
				height: ChipHeight,
				accent: true,
				label: {
					text: entry.box.guest,
					x: x + BoxPadX + guestWidth / 2,
					y: guestY + 13
				}
			};
		}

		const tags: PlacedChip[] = [];
		let chipY = y + entry.titleHeight + ChipTop;
		for (const row of entry.chipRows) {
			let chipX = x + BoxPadX;
			for (const chip of row) {
				tags.push({
					x: chipX,
					y: chipY,
					width: chip.width,
					height: ChipHeight,
					accent: chip.accent,
					// centred, so the width the layout guesses for the text is off by the same amount on
					// both sides rather than all of it on the right
					label: { text: chip.text, x: chipX + chip.width / 2, y: chipY + 13 }
				});
				chipX += chip.width + ChipGap;
			}
			chipY += ChipHeight + ChipGap;
		}

		boxes.push({
			...entry.box,
			x,
			y,
			width: entry.boxWidth,
			height,
			labelLines: entry.labelLines.map((text, row) => ({
				text,
				x: x + BoxPadX,
				y: y + BoxPadY + row * LabelLine + 13
			})),
			subtitleLines: entry.subtitleLines.map((text, row) => ({
				text,
				x: x + BoxPadX,
				y: y + BoxPadY + entry.labelLines.length * LabelLine + NoteGap + row * NoteLine + 11
			})),
			noteLines: entry.noteLines.map((text, row) => ({
				text,
				x: x + BoxPadX,
				y: noteTop + row * NoteLine + 11
			})),
			guestTag,
			titleRule: holds ? y + entry.titleHeight : null,
			tags
		});
	}

	// the middle of a gap is where a line turns and also where a membrane runs; there the line turns
	// halfway above it instead, so it crosses the membrane once and never lies on it
	const clearTurn = (from: number, turn: number) => {
		const line = membranes.find((membrane) => Math.abs(membrane.y - turn) < TurnClear);
		return line ? (from + line.y) / 2 : turn;
	};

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
		// the elbow turns in the gap above the target, and a band name that stands over its band takes
		// the lower part of that gap, so the free run ends where the name begins
		const midY = clearTurn(y1, (y1 + Math.max(y1, to.y - headroom)) / 2);

		edges.push({
			...edge,
			path: orthogonal(x1, y1, x2, y2, midY),
			arrow: `${x2},${to.y} ${x2 - ArrowHalfWidth},${y2} ${x2 + ArrowHalfWidth},${y2}`,
			// a label on a straight edge sits in the middle of the gap, which is where it has the most
			// room on both sides; on an elbow it belongs on the horizontal run, which is the turn
			...labelAt(edge.label, (x1 + x2) / 2, (x1 === x2 ? (y1 + to.y) / 2 : midY) - 4, type)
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
		const busY = clearTurn(foot, (foot + to.y) / 2);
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
			LegendSwatchWidth +
			LegendTextGap +
			type.width(item.label, type.size.note) +
			LegendItemGap;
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

function chipWidth(text: string, type: Typesetter) {
	return Math.round(type.width(text, type.size.chip) + 2 * ChipPadX);
}

// the chips of a container, packed into rows the box can hold; one that is wider than the box on its own
// gets a row to itself and runs over it, which the checker reports
function packedChips(chips: (string | StackChip)[], width: number, type: Typesetter) {
	type Packed = { text: string; accent: boolean; width: number };
	const rows: Packed[][] = [];
	let row: Packed[] = [];
	let used = 0;

	for (const chip of chips) {
		const text = typeof chip === 'string' ? chip : chip.text;
		const accent = typeof chip === 'string' ? false : chip.accent === true;
		const own = chipWidth(text, type);
		if (row.length && used + ChipGap + own > width) {
			rows.push(row);
			row = [];
			used = 0;
		}
		row.push({ text, accent, width: own });
		used = used ? used + ChipGap + own : own;
	}
	if (row.length) rows.push(row);

	return rows;
}

// the band name beside its band, a block of its own in the ruler down the left
function laidBesideBand(
	band: StackBand,
	top: number,
	rulerBox: number,
	type: Typesetter
): PlacedBand {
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
		mark: null,
		regionLines,
		label,
		noteLines: band.note
			? type.wrap(band.note, rulerBox, type.size.note).map((text, row) => ({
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
	// the territory, the name and the note are one run joined by middots, never three texts with gaps
	// between them: apart, the tail of the row reads as the label of whatever arrow it sits over, and
	// the gaps would have to be guessed from the letter count, which is never right twice
	const run = [(band.region ?? []).join(' '), band.label, band.note ?? '']
		.filter(Boolean)
		.join(' \u00b7 ');
	const head = laidHeading(run, trackX, top - TopRulerHeight);

	return {
		id: band.id,
		regionLines: [],
		label: head.label,
		noteLines: [],
		mark: head.mark
	};
}

// the label of an edge and the plate under it, so the text stays readable over a line it crosses
function labelAt(label: string | undefined, x: number, y: number, type: Typesetter) {
	const width = (label ? type.width(label, type.size.small) : 0) + 10;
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
