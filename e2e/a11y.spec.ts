import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openScreen, screens } from './heavy/screens';

// The main pages on the heavy account, checked by axe: both themes on a wide screen, where the colours differ, and
// a phone, where the layout does. A violation axe rates serious or critical fails the build: text nobody can read,
// a control without a name, a table a screen reader cannot follow.

test.describe.configure({ mode: 'parallel' });
test.use({ timezoneId: 'Europe/Kyiv', reducedMotion: 'reduce' });

/** A violation that was there before this check: where it is excused and how many elements it may touch. */
interface Known {
  themes: readonly ('light' | 'dark')[];
  elements: number;
}

/**
 * Violations that need a design decision, per page and rule of axe, with the reason. Each is excused only in the
 * themes named and for no more elements than counted here: one more element or another theme fails the build.
 * Take the entry out with the fix.
 */
const known: Record<string, Record<string, Known>> = {
  accounts: {
    // Each of the seven group headings is a button named "Collapse group" that shows the name of the group and a
    // count, so the name hides what is on the screen. The fix renames the buttons, and the unit tests find them by
    // that name.
    'label-content-name-mismatch': { themes: ['light', 'dark'], elements: 7 },
  },
  imports: {
    // The outlined red "Disconnect" of Monobank is #fa5252 on white, 3.28:1 at 12 px. Darkening the red of outlined
    // buttons changes every such button of the app: a decision for the design contract.
    'color-contrast': { themes: ['light'], elements: 1 },
  },
};

const views = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'light', width: 360 },
] as const;

for (const { theme, width } of views) {
  test.describe(`${theme}, ${width} px wide`, () => {
    test.use({ colorScheme: theme, viewport: { width, height: 800 } });
    for (const screen of screens) {
      test(`${screen.name} has no serious accessibility violation`, async ({ page }) => {
        const unexpected = await openScreen(page, screen, theme, 'uk');
        expect(unexpected, 'requests the mock in e2e/heavy/api.ts does not answer').toEqual([]);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const serious = violations
          .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
          .map((violation) => ({
            rule: violation.id,
            help: violation.help,
            where: violation.nodes.map(
              (node) => `${node.target.join(' ')}: ${[...node.any, ...node.all, ...node.none][0]?.message}`,
            ),
          }));
        const excused = (rule: string, elements: number) => {
          const entry = known[screen.name]?.[rule];
          return !!entry && entry.themes.includes(theme) && elements <= entry.elements;
        };
        expect(serious.filter((violation) => !excused(violation.rule, violation.where.length))).toEqual([]);
      });
    }
  });
}
