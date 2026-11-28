// the theme switch of the site: system, light or dark, kept in localStorage
// the inline script in app.html applies the stored choice before the first paint; it repeats the key

export type ThemeChoice = 'system' | 'light' | 'dark';

const ThemeStorageKey = 'theme';

export function readTheme(): ThemeChoice {
	try {
		const stored = localStorage.getItem(ThemeStorageKey);
		return stored === 'light' || stored === 'dark' ? stored : 'system';
	} catch {
		return 'system';
	}
}

// system removes data-theme, so color-scheme follows prefers-color-scheme again
export function applyTheme(choice: ThemeChoice) {
	const root = document.documentElement;
	if (choice === 'system') delete root.dataset.theme;
	else root.dataset.theme = choice;

	try {
		if (choice === 'system') localStorage.removeItem(ThemeStorageKey);
		else localStorage.setItem(ThemeStorageKey, choice);
	} catch {
		/* storage blocked, the choice lasts until the page is left */
	}
}
