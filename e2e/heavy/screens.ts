import { expect, type Page } from '@playwright/test';
import { mockApi, type Profile } from './api';
import { NOW } from './data';

export type Theme = 'light' | 'dark';
export type Language = 'uk' | 'en';

export interface Screen {
  /** Goes into the title of the test and the name of the file. */
  name: string;
  path: string;
  /** What the backend answers with, the state of the page in the name of its file; the heavy account by default. */
  profile?: Profile;
}

/** The main pages, as someone signed in to the heavy account sees them, and the sign-in page. */
export const screens: Screen[] = [
  { name: 'overview', path: '/' },
  { name: 'transactions', path: '/transactions' },
  { name: 'accounts', path: '/accounts' },
  { name: 'budget', path: '/budget' },
  { name: 'imports', path: '/imports' },
  { name: 'sign-in', path: '/login', profile: 'guest' },
];

/**
 * Opens a page of the app on mocked data at the fixed moment, in a theme and a language, and waits until it has
 * drawn everything. Returns the requests the mock did not know, to be checked after the page has settled.
 */
export async function openScreen(
  page: Page,
  screen: Screen,
  theme: Theme,
  language: Language,
): Promise<string[]> {
  const unexpected = await mockApi(page, screen.profile ?? 'heavy', language);
  let inFlight = 0;
  page.on('request', () => inFlight++);
  page.on('requestfinished', () => inFlight--);
  page.on('requestfailed', () => inFlight--);
  await page.clock.setFixedTime(new Date(NOW));
  // The app keeps both choices in the storage of the browser and reads them before the first paint.
  // A string, because the e2e code has no DOM types: it runs in the page.
  await page.addInitScript(
    `localStorage.setItem('ww-color-scheme', '${theme}'); localStorage.setItem('ww-language', '${language}');`,
  );
  await page.goto(screen.path);
  // The built page carries a static home with a heading of its own until the app replaces it
  await expect(page.locator('.ww-static')).toHaveCount(0);
  // The first pages of a run open while the server is still warming up, all workers at once: on a loaded machine
  // that takes longer than the usual five seconds
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 20_000 });
  // Drawn means: nothing is being fetched, no placeholder or spinner is left and the page has stopped growing,
  // three looks in a row. One request often starts the next (the feed, then what belongs to its days), so a single
  // quiet moment proves nothing.
  const look = `[document.querySelectorAll('.mantine-Skeleton-root, .mantine-Loader-root').length,
    document.documentElement.scrollHeight]`;
  const deadline = Date.now() + 20_000;
  let quiet = 0;
  let before = -1;
  while (quiet < 3) {
    await page.waitForTimeout(250);
    const [placeholders, height] = await page.evaluate<[number, number]>(look);
    quiet = inFlight === 0 && placeholders === 0 && height === before ? quiet + 1 : 0;
    if (Date.now() > deadline)
      throw new Error(
        `${screen.path} did not settle: ${inFlight} requests in flight, ${placeholders} placeholders, ` +
          `height ${before} then ${height}`,
      );
    before = height;
  }
  await page.evaluate('document.fonts.ready');
  return unexpected;
}
