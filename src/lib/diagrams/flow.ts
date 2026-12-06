// the layout of a flow diagram: lanes as columns, the nodes of a lane stacked inside it, edges routed
// between them
//
// the layout is computed here and not measured in the browser, so a prerendered page carries the finished
// drawing and shows it with no script at all

export interface FlowLane {
	id: string;
	label: string;
}

export interface FlowNode {
	id: string;
	lane: string;
	label: string;
	note?: string; // one short line under the label
	href?: string; // the page that documents this part
	accent?: boolean; // on the path the text beside it is explaining
}

export interface FlowEdge {
	from: string;
	to: string;
	label?: string;
	accent?: boolean;
}

// the visual language the same drawing is rendered in; compared in the dev server until one is picked
export type DiagramStyle = 'fluent' | 'schematic' | 'illustrated' | 'sketch';

export interface FlowData {
	title: string; // read out in place of the drawing
	description: string;
	lanes: FlowLane[];
	nodes: FlowNode[];
	edges: FlowEdge[];
}

// === metrics ===

// in px; the character budgets follow from the type sizes the diagram styles set
const NodeWidth = 184;
const LaneGap = 58; // room for an edge to turn and carry a short label
const NodeGap = 14;
const NodePadX = 12;
const NodePadY = 11;
const LabelLine = 18; // 14px label
const NoteLine = 15; // 12px note
const NoteGap = 3;
const LaneHeaderHeight = 26;
const FramePad = 8;
const EdgeRadius = 9;
const LabelBaseline = 13; // from the top of a 14px line to its baseline
const NoteBaseline = 11;
const ArrowLength = 7;
const ArrowHalfWidth = 4;
const EdgeLabelCharWidth = 5.6; // 11px
const EdgeLabelHeight = 16;

// how wide a character runs on average in segoe ui variable, measured against the two type sizes
const LabelCharWidth = 7.1;
const NoteCharWidth = 6.1;

// === the laid out drawing ===

export interface TextLine {
	text: string;
	x: number;
	y: number; // the baseline
}

export interface PlacedNode extends FlowNode {
	x: number;
	y: number;
	width: number;
	height: number;
	labelLines: TextLine[];
	noteLines: TextLine[];
}

export interface PlacedEdge extends FlowEdge {
	path: string;
	arrow: string; // the three points of the head at the target
	labelX: number;
	labelY: number; // the baseline
	labelAnchor: 'middle' | 'start';
	labelBox: { x: number; y: number; width: number; height: number }; // the plate under the label
}

export interface PlacedLane extends FlowLane {
	x: number;
	width: number;
}

export interface FlowLayout {
	width: number;
	height: number;
	headerY: number;
	lanes: PlacedLane[];
	nodes: PlacedNode[];
	edges: PlacedEdge[];
}

// places every node and routes every edge; the lanes are columns in the order they are given, and a lane
// is centred against the tallest one
export function layoutFlow(data: FlowData): FlowLayout {
	const labelChars = Math.floor((NodeWidth - 2 * NodePadX) / LabelCharWidth);
	const noteChars = Math.floor((NodeWidth - 2 * NodePadX) / NoteCharWidth);

	const lanes: PlacedLane[] = data.lanes.map((lane, index) => ({
		...lane,
		x: FramePad + index * (NodeWidth + LaneGap),
		width: NodeWidth
	}));

	// every node with its wrapped text and the height that follows from it
	const sized = data.nodes.map((node) => {
		const labelLines = wrap(node.label, labelChars);
		const noteLines = node.note ? wrap(node.note, noteChars) : [];
		const height =
			2 * NodePadY +
			labelLines.length * LabelLine +
			(noteLines.length ? NoteGap + noteLines.length * NoteLine : 0);
		return { node, labelLines, noteLines, height };
	});

	const laneHeights = lanes.map((lane) => {
		const inLane = sized.filter((entry) => entry.node.lane === lane.id);
		if (!inLane.length) return 0;
		return inLane.reduce((sum, entry) => sum + entry.height, 0) + (inLane.length - 1) * NodeGap;
	});
	const tallest = Math.max(...laneHeights, 0);
	const top = FramePad + LaneHeaderHeight;

	const placed: PlacedNode[] = [];
	lanes.forEach((lane, index) => {
		let y = top + (tallest - laneHeights[index]) / 2;
		for (const entry of sized.filter((candidate) => candidate.node.lane === lane.id)) {
			const textX = lane.x + NodePadX;
			const noteTop = y + NodePadY + entry.labelLines.length * LabelLine + NoteGap;
			placed.push({
				...entry.node,
				x: lane.x,
				y,
				width: NodeWidth,
				height: entry.height,
				labelLines: entry.labelLines.map((text, line) => ({
					text,
					x: textX,
					y: y + NodePadY + line * LabelLine + LabelBaseline
				})),
				noteLines: entry.noteLines.map((text, line) => ({
					text,
					x: textX,
					y: noteTop + line * NoteLine + NoteBaseline
				}))
			});
			y += entry.height + NodeGap;
		}
	});

	const byId = new Map(placed.map((node) => [node.id, node]));
	const edges: PlacedEdge[] = [];
	for (const edge of data.edges) {
		const from = byId.get(edge.from);
		const to = byId.get(edge.to);
		if (!from || !to) continue; // an edge naming a node that is not in the data is dropped

		// two nodes of one lane stand above each other, so the edge runs straight down the middle; every
		// other edge leaves to the right and turns half way to the next lane
		if (from.lane === to.lane) {
			const cx = from.x + from.width / 2;
			const down = to.y > from.y;
			const start = down ? from.y + from.height : from.y;
			const tip = down ? to.y : to.y + to.height;
			const stem = down ? tip - ArrowLength : tip + ArrowLength;
			edges.push({
				...edge,
				path: `M ${cx} ${start} V ${stem}`,
				arrow: `${cx},${tip} ${cx - ArrowHalfWidth},${stem} ${cx + ArrowHalfWidth},${stem}`,
				...labelAt(edge.label, cx + 10, (start + stem) / 2, 'start')
			});
			continue;
		}

		const x1 = from.x + from.width;
		const y1 = from.y + from.height / 2;
		const x2 = to.x - ArrowLength;
		const y2 = to.y + to.height / 2;
		const midX = (x1 + to.x) / 2;

		edges.push({
			...edge,
			path: orthogonal(x1, y1, x2, y2, midX),
			arrow: `${to.x},${y2} ${x2},${y2 - ArrowHalfWidth} ${x2},${y2 + ArrowHalfWidth}`,
			...labelAt(edge.label, midX, (y1 + y2) / 2 - 7, 'middle')
		});
	}

	return {
		width: FramePad * 2 + lanes.length * NodeWidth + (lanes.length - 1) * LaneGap,
		height: top + tallest + FramePad,
		headerY: FramePad + 13,
		lanes,
		nodes: placed,
		edges
	};
}

// === helpers ===

// the label of an edge and the plate under it; a lane gap is narrower than most labels, so the plate
// keeps the text off the lines and boxes it crosses
function labelAt(label: string | undefined, x: number, y: number, anchor: 'middle' | 'start') {
	const width = (label?.length ?? 0) * EdgeLabelCharWidth + 10;
	return {
		labelX: x,
		labelY: y,
		labelAnchor: anchor,
		labelBox: {
			x: anchor === 'middle' ? x - width / 2 : x - 5,
			y: y - 11,
			width,
			height: EdgeLabelHeight
		}
	};
}

// out of the source, down or up at the half way mark, into the target; the corners are rounded as far as
// the two runs allow
function orthogonal(x1: number, y1: number, x2: number, y2: number, midX: number) {
	if (Math.abs(y1 - y2) < 1) return `M ${x1} ${y1} H ${x2}`;

	const down = y2 > y1 ? 1 : -1;
	const radius = Math.min(EdgeRadius, Math.abs(y2 - y1) / 2, midX - x1, x2 - midX);
	return [
		`M ${x1} ${y1}`,
		`H ${midX - radius}`,
		`Q ${midX} ${y1} ${midX} ${y1 + down * radius}`,
		`V ${y2 - down * radius}`,
		`Q ${midX} ${y2} ${midX + radius} ${y2}`,
		`H ${x2}`
	].join(' ');
}

// greedy wrap at whole words; a word longer than the budget keeps its own line and is left to overflow
function wrap(text: string, chars: number) {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(' ')) {
		const next = line ? `${line} ${word}` : word;
		if (next.length <= chars || !line) {
			line = next;
		} else {
			lines.push(line);
			line = word;
		}
	}
	if (line) lines.push(line);
	return lines;
}
