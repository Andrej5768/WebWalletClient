import { expect, test } from '@playwright/test';
import { openScreen, screens, type Language, type Screen, type Theme } from './heavy/screens';

// Pictures of the main pages on the heavy account, to look at after a change of the interface: `npm run screens`.
// Nothing is compared and nothing is committed: the files land in `screens/`, named
// <page>-<state>-<theme>-<language>-<width>.png. A test is titled like its file, so
// `npm run screens -- -g accounts` or `-g budget-heavy-dark-uk-360` draws only those.

const HEIGHT = 800;

/** The empty and the failed state are drawn for two pages, in one combination: the layout is what is looked at. */
const states: Screen[] = [
  { name: 'transactions', path: '/transactions', profile: 'empty' },
  { name: 'transactions', path: '/transactions', profile: 'error' },
  { name: 'accounts', path: '/accounts', profile: 'empty' },
  { name: 'accounts', path: '/accounts', profile: 'error' },
];

function capture(screen: Screen, theme: Theme, language: Language, width: number) {
  const name = [screen.name, screen.profile ?? 'heavy', theme, language, width].join('-');
  test.describe(() => {
    test.use({ viewport: { width, height: HEIGHT }, colorScheme: theme });
    test(name, async ({ page }) => {
      const unexpected = await openScreen(page, screen, theme, language);
      await page.screenshot({ path: `screens/${name}.png`, fullPage: true, animations: 'disabled' });
      expect(unexpected, 'requests the mock in e2e/heavy/api.ts does not answer').toEqual([]);
    });
  });
}

for (const screen of screens)
  for (const theme of ['light', 'dark'] as const)
    for (const language of ['uk', 'en'] as const)
      for (const width of [360, 1280]) capture(screen, theme, language, width);

for (const screen of states) capture(screen, 'light', 'uk', 360);
