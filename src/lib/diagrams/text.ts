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
export const LabelCharWidth = 7.1; // 14px
export const NoteCharWidth = 6.1; // 12px

// greedy wrap at whole words; a word longer than the budget keeps its own line and is left to overflow
export function wrap(text: string, chars: number) {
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
