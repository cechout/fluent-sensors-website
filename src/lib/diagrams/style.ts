// the visual language a drawing is rendered in; every diagram component takes it, so one picker in the
// dev server switches all of them at once
//
// --- revisit: diagram styles ---
// Fluent surfaces is picked (2026-12-06); the other three stay until the documentation chapter is built,
// then they and this type go and the components keep the one look

export type DiagramStyle = 'fluent' | 'schematic' | 'illustrated' | 'sketch';

// the room a drawing keeps outside its own layout, on every side
//
// svg paints a line centred on the path, so half of the outermost line of a drawing falls outside the
// box the layout built and the frame cuts it off; the box a layout builds therefore is not the frame,
// the frame is this much larger on every side
//
// the frame reaches that far out of the text column to pay for it, so the drawing itself still starts
// exactly where the paragraphs start and nothing is scaled down to make room
export const Bleed = 2;
