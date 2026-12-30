import dayjs from 'dayjs';
import { budgetRowOf, outsidePlanOf } from '../test/fixtures';
import {
  flatEnvelopes,
  monthFeedLink,
  monthProgress,
  outsidePlanRows,
  parseMonth,
  spentShare,
} from './model';

describe('parseMonth', () => {
  it('reads YYYY-MM and falls back to the current month', () => {
    expect(parseMonth('2026-09').format('YYYY-MM-DD')).toBe('2026-09-01');
    expect(parseMonth('oops', dayjs('2026-10-15')).format('YYYY-MM-DD')).toBe('2026-10-01');
  });
});

describe('flatEnvelopes', () => {
  const food = budgetRowOf({
    categoryId: 1,
    name: 'Їжа',
    children: [
      budgetRowOf({
        categoryId: 2,
        name: 'Продукти',
        parentId: 1,
        ownAssigned: 9000,
        ownActivity: -4950,
        ownAvailable: 4050,
      }),
      budgetRowOf({
        categoryId: 3,
        name: 'Кафе',
        parentId: 1,
        ownAssigned: 2000,
        ownActivity: -2340,
        ownAvailable: -340,
      }),
    ],
  });

  it('lists every own envelope for moving money', () => {
    expect(flatEnvelopes([food]).map((row) => [row.name, row.assigned])).toEqual([
      ['Їжа', 0],
      ['Продукти', 9000],
      ['Кафе', 2000],
    ]);
  });
});

describe('monthProgress', () => {
  it('is the share of the current month that has passed', () => {
    expect(monthProgress(dayjs('2026-10-01'), dayjs('2026-10-15'))).toBeCloseTo(15 / 31);
    expect(monthProgress(dayjs('2026-09-01'), dayjs('2026-10-15'))).toBeNull();
  });
});

describe('spentShare', () => {
  it('compares spending with the money the envelope had', () => {
    expect(spentShare({ activity: -4950, available: 4050 })).toBeCloseTo(0.55);
    expect(spentShare({ activity: -2340, available: -340 })).toBeCloseTo(1.17);
    expect(spentShare({ activity: 0, available: 0 })).toBe(0);
  });
});

describe('outsidePlanRows', () => {
  it('gives each sum the sign of its effect on the free money, in display order', () => {
    const rows = outsidePlanRows(
      outsidePlanOf({
        uncategorizedSpending: 1250.5,
        movedOut: 5000,
        movedOutTo: [{ accountId: 7, name: 'Депозит', amount: 5000 }],
        movedIn: 2000,
        movedInFrom: [{ accountId: 8, name: 'Банка', amount: 2000 }],
        carriedOverspending: 340,
        overspentEnvelopes: [{ categoryId: 3, name: 'Кафе', amount: 340 }],
      }),
    );

    expect(rows.map((row) => [row.kind, row.effect])).toEqual([
      ['uncategorized', -1250.5],
      ['movedOut', -5000],
      ['movedIn', 2000],
      ['carriedOverspending', -340],
    ]);
    expect(rows.map((row) => row.parts)).toEqual([
      [],
      [{ id: 7, name: 'Депозит', amount: 5000 }],
      [{ id: 8, name: 'Банка', amount: 2000 }],
      [{ id: 3, name: 'Кафе', amount: 340 }],
    ]);
  });

  it('leaves out the rows without a sum', () => {
    expect(outsidePlanRows(outsidePlanOf())).toEqual([]);
    expect(outsidePlanRows(outsidePlanOf({ movedIn: 2000 })).map((row) => row.kind)).toEqual(['movedIn']);
  });
});

describe('monthFeedLink', () => {
  it('opens the feed on the whole month with the filters', () => {
    expect(monthFeedLink('2026-02', { type: 'TRANSFER', accountId: 7 })).toBe(
      '/transactions?period=custom&from=2026-02-01&to=2026-02-28&type=TRANSFER&accountId=7',
    );
    expect(monthFeedLink('2026-12', { uncategorized: 1, inBudget: true })).toBe(
      '/transactions?period=custom&from=2026-12-01&to=2026-12-31&uncategorized=1&inBudget=true',
    );
  });
});
