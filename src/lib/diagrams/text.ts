// the text pieces every diagram layout needs
//
// the wrapping is done here and not measured in the browser, so a prerendered page carries the finished
// drawing; the character budgets come from the average width of a character in the face a style sets

export interface TextLine {
	text: string;
	x: number;
	y: number; // the baseline
}

// in px, measured against segoe ui variable at the two sizes the diagrams use
// an all caps label is far wider per character than a mixed case one, so the budget is set for the wider
// case; a single word without camel humps is left whole either way, only a label of several words wraps
// a line earlier for it
export const LabelCharWidth = 7.8; // 14px
export const NoteCharWidth = 6.1; // 12px

// a word that does not fit is cut at its camel case humps, so a type name wraps inside its box instead
// of running out of it; a word without humps is left whole and allowed to overflow
function pieces(word: string, chars: number) {
	if (word.length <= chars) return [word];

	const humps = word.split(/(?=[A-Z])/).filter(Boolean);
	if (humps.length < 2) return [word];

	const parts: string[] = [];
	let part = '';
	for (const hump of humps) {
		const next = part + hump;
		if (next.length <= chars || !part) part = next;
		else {
			parts.push(part);
			part = hump;
		}
	}
	if (part) parts.push(part);
	return parts;
}

// greedy wrap at whole words
export function wrap(text: string, chars: number) {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(' ').flatMap((part) => pieces(part, chars))) {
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

// the wrapped lines of a block of text, each on its baseline
export function lay(
	text: string,
	chars: number,
	x: number,
	top: number,
	line: number,
	baseline: number
) {
	return wrap(text, chars).map((part, index) => ({
		text: part,
		x,
		y: top + index * line + baseline
	}));
}
