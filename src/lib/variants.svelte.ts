// design variants to compare on the running page; the picker exists in the dev server only, so a build
// always renders the first option of every group
//
// --- revisit: design variants ---
// a temporary tool while the look is decided; once every group has a pick, the other options and this
// file go, and the components keep only the chosen shape

export const VariantGroups = [
	{
		key: 'heroBackground',
		label: 'Hero background',
		options: [
			['glow', 'Soft glow, still'],
			['drift', 'Drifting glow (Files)'],
			['waves', 'Flowing lines (FluentFlyout)'],
			['traces', 'Live sensor graph'],
			['wall', 'Wall of sensor cards (iStat Menus)']
		]
	},
	{
		key: 'heroFacts',
		label: 'Hero facts',
		options: [
			['version', 'Version line'],
			['pills', 'Fact pills (FluentFlyout)'],
			['announce', 'Whats new pill and a fact line']
		]
	},
	{
		key: 'sectionHeader',
		label: 'Section headers',
		options: [
			['pill', 'Pill, centered (Files)'],
			['icon', 'Icon tile, centered'],
			['split', 'Left, lead beside']
		]
	},
	{
		key: 'community',
		label: 'Community',
		options: [
			['cards', 'Two cards (Files)'],
			['facts', 'Numbers, then four tiles'],
			['bento', 'Sponsor banner and three tiles'],
			['band', 'Own band, list beside']
		]
	},
	{
		key: 'sectionBackground',
		label: 'Section backgrounds',
		options: [
			['plain', 'One background'],
			['bands', 'Alternating layers'],
			['glows', 'A glow per section'],
			['circuit', 'Circuit traces']
		]
	},
	{
		key: 'tileHover',
		label: 'Tile hover',
		options: [
			['none', 'None'],
			['reveal', 'Reveal light (Windows 10)']
		]
	},
	{
		key: 'tileClick',
		label: 'Tile click',
		options: [
			['none', 'None'],
			['expand', 'Grows to the full row'],
			['dialog', 'Opens a dialog']
		]
	}
] as const;

export type VariantKey = (typeof VariantGroups)[number]['key'];

const VariantStorageKey = 'variants';

export const variants: Record<VariantKey, string> = $state(
	Object.fromEntries(VariantGroups.map((group) => [group.key, group.options[0][0]])) as Record<
		VariantKey,
		string
	>
);

// takes over the picks of the last visit; unknown keys and options are dropped
export function restoreVariants() {
	try {
		const stored = JSON.parse(localStorage.getItem(VariantStorageKey) ?? '{}');
		for (const group of VariantGroups) {
			const pick = stored[group.key];
			if (group.options.some(([id]) => id === pick)) variants[group.key] = pick;
		}
	} catch {
		/* nothing stored yet */
	}
}

export function pickVariant(key: VariantKey, option: string) {
	variants[key] = option;
	try {
		localStorage.setItem(VariantStorageKey, JSON.stringify(variants));
	} catch {
		/* storage blocked, the pick lasts until the page is left */
	}
}
