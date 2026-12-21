// @ts-nocheck -- a hand run dev tool, not part of the site; it is checked by running it
// measures every drawing of the documentation over the rendered dom and reports what is wrong with it
//
// it exists because looking at a screenshot does not catch a box that is four pixels taller than its
// neighbour, a label that starts above the frame, or two notes that sit on top of each other; all three
// shipped once and all three are arithmetic
//
// nothing imports this file, so it never reaches the build; it lives under src because that is the only
// tree the dev server will hand out, and it is loaded by hand over an open /docs:
//   (0, eval)(await (await fetch('/src/lib/diagrams/check.dev.js')).text())
//
// every coordinate is read with getBBox, which is the elements own user space; the drawings place
// everything absolutely and use no transforms, so that is the same space as the viewBox

(() => {
	// how much two boxes may touch before it counts, in user units
	const Touch = 1.5;
	// how far past the frame a drawing may reach before it counts as clipped; the ink is measured to
	// the half pixel, so this is rounding and nothing else
	// it was half a pixel once, which is exactly half of the thinnest line there is, so a hairline on
	// the edge of a drawing was cut in half by the frame and never reported
	const Edge = 0.1;
	const TextBleed = 0.18; // the em box of a text run is taller than its ink, so it is trimmed before comparing
	const ArrowReach = 10; // an edge path stops short of its target by the length of the head, so it may end this far out
	const SameBand = 0.5; // two boxes are neighbours when their vertical ranges overlap by this much
	const Clear = 13; // how far a text has to stay from a box it has nothing to do with
	// from the baseline of the last line in a box to the bottom edge of that box: the padding every
	// drawing is built with, plus the room a descender needs under the baseline
	const Foot = 12;

	// a rect a text is allowed to sit on: the plate that is drawn for it, a block of a time row, the
	// board a part stands on, the swatch of a legend
	// every block of a time row, whatever kind it is: a block a kind is added for later is a backdrop
	// too, and spelling them out one by one made the checker fail on the first new one
	const Backdrops = /^(edge-plate|swatch|board|seg-\w+|tick|grid)\b/;

	const problems = [];

	// half the line an element is drawn with, which is how far its ink reaches past its own box
	function inkOf(element) {
		const style = getComputedStyle(element);
		if (!style.stroke || style.stroke === 'none') return 0;
		return (parseFloat(style.strokeWidth) || 0) / 2;
	}

	function grown(box, by) {
		if (!by) return box;
		return {
			x: box.x - by,
			y: box.y - by,
			width: box.width + 2 * by,
			height: box.height + 2 * by
		};
	}

	function boxOf(element) {
		try {
			const b = element.getBBox();
			if (!b.width && !b.height) return null;
			// getBBox answers in the elements own space, before its transform; the rail label is turned on
			// its side, so its four corners are carried over by hand rather than read as a wide flat box
			const m = element.transform?.baseVal?.consolidate()?.matrix;
			if (!m) return b;
			const xs = [];
			const ys = [];
			for (const [x, y] of [
				[b.x, b.y],
				[b.x + b.width, b.y],
				[b.x, b.y + b.height],
				[b.x + b.width, b.y + b.height]
			]) {
				xs.push(m.a * x + m.c * y + m.e);
				ys.push(m.b * x + m.d * y + m.f);
			}
			const x = Math.min(...xs);
			const y = Math.min(...ys);
			return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
		} catch {
			return null; // an element that is not rendered has no box
		}
	}

	// how far apart two rects are; null when they touch or overlap, which is rule 3s business
	function clearance(a, b) {
		const x = Math.max(a.x - (b.x + b.width), b.x - (a.x + a.width));
		const y = Math.max(a.y - (b.y + b.height), b.y - (a.y + a.height));
		if (x <= 0 && y <= 0) return null;
		return Math.hypot(Math.max(x, 0), Math.max(y, 0));
	}

	function overlap(a, b, slack = 0) {
		const x = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
		const y = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
		return x > slack && y > slack ? { x, y } : null;
	}

	function trim(box) {
		const cut = box.height * TextBleed;
		return { x: box.x, y: box.y + cut, width: box.width, height: box.height - 2 * cut };
	}

	function where(box) {
		return `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)}`;
	}

	const figures = [...document.querySelectorAll('figure.diagram')];

	figures.forEach((figure, index) => {
		const svg = figure.querySelector('svg');
		if (!svg) return;

		const name = svg.getAttribute('aria-label') ?? `drawing ${index + 1}`;
		const view = svg.viewBox.baseVal;
		const say = (rule, detail) => problems.push({ drawing: index, name, rule, detail });

		const drawn = (selector) =>
			[...svg.querySelectorAll(selector)].filter((element) => !element.closest('defs'));

		// === 1. nothing leaves the frame, in any direction ===

		for (const element of drawn('rect, text, line, path, polygon')) {
			const plain = boxOf(element);
			if (!plain) continue;

			// what is painted is wider than the path: a line is drawn centred on it, so half of it lies
			// outside the box the layout built and is what the frame cuts off first
			const box = grown(plain, inkOf(element));

			const label =
				`${element.tagName}.${element.getAttribute('class') ?? ''} ${(element.textContent ?? '').slice(0, 28)}`.trim();
			if (box.y < view.y - Edge) say('clipped at the top', `${label} at ${where(box)}`);
			if (box.x < view.x - Edge) say('clipped at the left', `${label} at ${where(box)}`);
			if (box.x + box.width > view.x + view.width + Edge)
				say(
					'runs off to the right',
					`${label} ends at ${Math.round(box.x + box.width)}, frame is ${view.x + view.width}`
				);
			if (box.y + box.height > view.y + view.height + Edge)
				say(
					'runs off the bottom',
					`${label} ends at ${Math.round(box.y + box.height)}, frame is ${view.y + view.height}`
				);
		}

		// === 2. no two text runs sit on each other ===

		const texts = drawn('text')
			.map((element) => ({ element, box: boxOf(element) }))
			.filter((entry) => entry.box);

		for (let i = 0; i < texts.length; i++) {
			for (let k = i + 1; k < texts.length; k++) {
				const hit = overlap(trim(texts[i].box), trim(texts[k].box), Touch);
				if (!hit) continue;
				say(
					'two texts overlap',
					`"${texts[i].element.textContent.slice(0, 30)}" and "${texts[k].element.textContent.slice(0, 30)}" by ${Math.round(hit.x)}x${Math.round(hit.y)}`
				);
			}
		}

		// === 3. a text only sits on a rect that is drawn for it ===

		const rects = drawn('rect')
			.map((element) => ({ element, box: boxOf(element) }))
			.filter((entry) => entry.box);

		for (const text of texts) {
			for (const rect of rects) {
				if (text.element.parentElement === rect.element.parentElement) continue; // same piece
				if (Backdrops.test(rect.element.getAttribute('class') ?? '')) continue;
				const hit = overlap(trim(text.box), rect.box, Touch);
				if (!hit) continue;
				say(
					'a text sits on a box it does not belong to',
					`"${text.element.textContent.slice(0, 30)}" over rect.${rect.element.getAttribute('class')} at ${where(rect.box)}`
				);
			}
		}

		// === 4. boxes standing side by side are the same height ===

		// the legend is a key, not part of the drawing: its frames stand alone on purpose and are not
		// measured against the boxes above them
		const boxes = rects.filter(
			(entry) =>
				/\bbox\b/.test(entry.element.getAttribute('class') ?? '') &&
				!entry.element.closest('.legend')
		);

		for (let i = 0; i < boxes.length; i++) {
			for (let k = i + 1; k < boxes.length; k++) {
				const a = boxes[i].box;
				const b = boxes[k].box;

				// neighbours: they share most of their vertical run and do not overlap sideways
				const shared = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
				if (shared < Math.min(a.height, b.height) * SameBand) continue;
				if (overlap(a, b, Touch)) {
					say('two boxes overlap', `${where(a)} and ${where(b)}`);
					continue;
				}

				if (Math.abs(a.y - b.y) > 0.5 || Math.abs(a.height - b.height) > 0.5) {
					say(
						'neighbours are not the same height',
						`${where(a)} against ${where(b)}: top differs by ${Math.round(Math.abs(a.y - b.y))}, height by ${Math.round(Math.abs(a.height - b.height))}`
					);
				}
			}
		}

		// === 5. every arrow head lands on a box ===

		for (const head of drawn('.edge polygon.head')) {
			const box = boxOf(head);
			if (!box) continue;
			const tipX = box.x + box.width / 2;
			const tipY = box.y + box.height / 2;

			const lands = boxes.some(({ box: target }) => {
				const near =
					tipX > target.x - ArrowReach &&
					tipX < target.x + target.width + ArrowReach &&
					tipY > target.y - ArrowReach &&
					tipY < target.y + target.height + ArrowReach;
				return near;
			});
			if (!lands)
				say(
					'an arrow points at nothing',
					`head at ${Math.round(tipX)},${Math.round(tipY)}`
				);
		}

		// === 6. every box hangs on something ===

		// in a drawing made of edges, a box connected to nothing is either missing an edge or saying that
		// the part has nothing to do with the rest, and it never means the second one
		// the whole run of every edge, not only its two ends: an edge that bundles several boxes into one
		// target leaves each of them along the way
		const edgeEnds = drawn('.edge path.line').flatMap((line) => {
			const length = line.getTotalLength();
			if (!length) return [];
			const points = [];
			for (let at = 0; at < length; at += ArrowReach) points.push(line.getPointAtLength(at));
			points.push(line.getPointAtLength(length));
			return points;
		});

		// a drawing that draws no edge at all is not a graph; a floor plan puts its parts in places and
		// lets the outline and the spine say what belongs together, so this rule has nothing to measure
		if (boxes.length > 1 && edgeEnds.length) {
			const loose = boxes.filter(
				({ box }) =>
					!edgeEnds.some(
						(point) =>
							point.x > box.x - ArrowReach &&
							point.x < box.x + box.width + ArrowReach &&
							point.y > box.y - ArrowReach &&
							point.y < box.y + box.height + ArrowReach
					)
			);
			for (const { box, element } of loose) {
				const label =
					element.parentElement?.querySelector('text')?.textContent ?? where(box);
				say('nothing connects this box to the rest', label.slice(0, 40));
			}
		}

		// === 7. every edge starts and ends at a box ===

		for (const line of drawn('.edge path.line')) {
			const length = line.getTotalLength();
			if (!length) continue;
			for (const [label, point] of [
				['starts', line.getPointAtLength(0)],
				['ends', line.getPointAtLength(length)]
			]) {
				const touches = boxes.some(
					({ box }) =>
						point.x > box.x - ArrowReach &&
						point.x < box.x + box.width + ArrowReach &&
						point.y > box.y - ArrowReach &&
						point.y < box.y + box.height + ArrowReach
				);
				if (!touches)
					say(
						`an edge ${label} in open space`,
						`at ${Math.round(point.x)},${Math.round(point.y)}`
					);
			}
		}

		// === 8. nothing crowds a box it has nothing to do with ===

		// a text that stops four pixels short of a box it does not belong to reads as a mistake even
		// though it never overlaps it; the ruler running up against the first column is what this caught
		for (const text of texts) {
			if (text.element.closest('.legend')) continue;
			for (const rect of rects) {
				if (text.element.parentElement === rect.element.parentElement) continue;
				if (Backdrops.test(rect.element.getAttribute('class') ?? '')) continue;
				if (rect.element.closest('.legend')) continue;
				const gap = clearance(trim(text.box), rect.box);
				if (gap === null || gap >= Clear) continue;
				say(
					'a text crowds a box it does not belong to',
					`"${text.element.textContent.slice(0, 30)}" is ${Math.round(gap)} from rect.${rect.element.getAttribute('class')} at ${where(rect.box)}`
				);
			}
		}

		// the text a box carries: written in the same piece of the drawing and standing inside it, which
		// is what tells a label of its own from a note that happens to pass by
		const ownText = (element, box) =>
			texts.filter((text) => {
				if (text.element.parentElement !== element.parentElement) return false;
				const midX = text.box.x + text.box.width / 2;
				const midY = text.box.y + text.box.height / 2;
				return (
					midX > box.x &&
					midX < box.x + box.width &&
					midY > box.y &&
					midY < box.y + box.height
				);
			});

		// === 9. a box keeps room under the last line of its own text ===

		// a box is padded by the same amount at the top and the bottom, but only the top is laid out
		// from; a box of a fixed height runs out of room the moment a note wraps one line further, and
		// the last line then sits on the edge it is written inside, which rules 2 and 8 never see
		// because the text and the box belong together
		for (const { element, box } of boxes) {
			const own = ownText(element, box);
			if (!own.length) continue;

			// the baseline the drawing placed, not the em box the font reports: it is the number the
			// layout works in, and it does not move with the face a style variant picks
			const last = own.reduce(
				(lowest, text) => Math.max(lowest, Number(text.element.getAttribute('y'))),
				-Infinity
			);
			if (!Number.isFinite(last)) continue;
			const foot = box.y + box.height - last;
			if (foot >= Foot) continue;
			const first = own.reduce(
				(highest, text) => Math.min(highest, Number(text.element.getAttribute('y'))),
				Infinity
			);
			say(
				'a box is tight under its own text',
				`"${own[0].element.textContent.slice(0, 30)}" at ${where(box)}: ${Math.round(foot)} under the last baseline, ${Math.round(first - box.y)} over the first`
			);
		}

		// === 10. a text stays inside the box it is written in ===

		// the wrap breaks at whole words and cuts a long one at its camel case humps; a word with
		// nothing to break at is left whole and allowed to run, so a box narrower than its own longest
		// word shows up as nothing but a letter crossing the frame of that box
		for (const { element, box } of boxes) {
			for (const text of ownText(element, box)) {
				const over = Math.max(
					box.x - text.box.x,
					text.box.x + text.box.width - (box.x + box.width)
				);
				if (over <= Touch) continue;
				say(
					'a text is wider than the box it is written in',
					`"${text.element.textContent.slice(0, 30)}" at ${where(box)}: ${Math.round(over)} over the edge`
				);
			}
		}
	});

	// one line per drawing, then the detail
	const byDrawing = figures.map((figure, index) => {
		const svg = figure.querySelector('svg');
		const mine = problems.filter((problem) => problem.drawing === index);
		return {
			drawing: index,
			name: svg?.getAttribute('aria-label') ?? `drawing ${index + 1}`,
			problems: mine.length
		};
	});

	return {
		ok: problems.length === 0,
		drawings: byDrawing,
		problems: problems.map(
			(problem) => `[${problem.drawing}] ${problem.rule}: ${problem.detail}`
		)
	};
})();
