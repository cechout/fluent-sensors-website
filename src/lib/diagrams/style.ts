// the visual language a drawing is rendered in; every diagram component takes it, so one picker in the
// dev server switches all of them at once
//
// --- revisit: diagram styles ---
// Fluent surfaces is picked (2026-12-06); the other three stay until the documentation chapter is built,
// then they and this type go and the components keep the one look

export type DiagramStyle = 'fluent' | 'schematic' | 'illustrated' | 'sketch';
