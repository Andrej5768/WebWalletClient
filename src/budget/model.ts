import dayjs from 'dayjs';
import type { Schemas } from '../api/client';
import { isoDate, kyivToday } from '../lib/periods';

export type MonthBudget = Schemas['MonthResponse'];
export type BudgetRow = Schemas['CategoryRow'];

/** The own envelope of one category: what is assigned to it and spent from it, without its subcategories. */
export interface Envelope {
  categoryId: number;
  name: string;
  assigned: number;
  activity: number;
  available: number;
}

/** "2026-10" from the URL, or the current month when it is missing or malformed. */
export function parseMonth(value: string | null, today: dayjs.Dayjs = kyivToday()): dayjs.Dayjs {
  const parsed = value && /^\d{4}-\d{2}$/.test(value) ? dayjs(`${value}-01`) : null;
  return parsed?.isValid() ? parsed : today.startOf('month');
}

function ownEnvelope(row: BudgetRow): Envelope {
  return {
    categoryId: row.categoryId,
    name: row.name,
    assigned: row.ownAssigned,
    activity: row.ownActivity,
    available: row.ownAvailable,
  };
}

/** Every own envelope in display order, groups included. */
export function flatEnvelopes(rows: BudgetRow[]): Envelope[] {
  return rows.flatMap((row) => [ownEnvelope(row), ...row.children.map(ownEnvelope)]);
}

/** Share of the month that has passed, 0..1, for the "today" marker; null for other months. */
export function monthProgress(month: dayjs.Dayjs, today: dayjs.Dayjs = kyivToday()): number | null {
  if (!month.isSame(today, 'month')) return null;
  return today.date() / today.daysInMonth();
}

/** Spent share of the money available at the start of the month (assigned plus rollover). */
export function spentShare(envelope: Pick<Envelope, 'activity' | 'available'>): number {
  const spent = -envelope.activity;
  const budget = envelope.available + spent;
  if (budget <= 0) return spent > 0 ? 1 : 0;
  return spent / budget;
}

export type OutsidePlan = MonthBudget['outsidePlan'];

/** An account or an envelope with its share of a sum. */
export interface OutsidePlanPart {
  id: number;
  name: string;
  amount: number;
}

/** Money that changed what is free after the plan without being planned: one row of the "Outside the plan" card. */
export interface OutsidePlanRow {
  kind: 'uncategorized' | 'movedOut' | 'movedIn' | 'carriedOverspending';
  /** What the row does to the free money: a negative sum takes from it. */
  effect: number;
  /** The accounts or the envelopes the sum is made of; none for the spending without a category. */
  parts: OutsidePlanPart[];
}

const accountPart = (item: OutsidePlan['movedOutTo'][number]): OutsidePlanPart => ({
  id: item.accountId,
  name: item.name,
  amount: item.amount,
});

/** The rows of the "Outside the plan" card in display order; a row with an empty sum is left out. */
export function outsidePlanRows(outside: OutsidePlan): OutsidePlanRow[] {
  const rows: OutsidePlanRow[] = [
    { kind: 'uncategorized', effect: -outside.uncategorizedSpending, parts: [] },
    { kind: 'movedOut', effect: -outside.movedOut, parts: outside.movedOutTo.map(accountPart) },
    { kind: 'movedIn', effect: outside.movedIn, parts: outside.movedInFrom.map(accountPart) },
    {
      kind: 'carriedOverspending',
      effect: -outside.carriedOverspending,
      parts: outside.overspentEnvelopes.map((item) => ({
        id: item.categoryId,
        name: item.name,
        amount: item.amount,
      })),
    },
  ];
  return rows.filter((row) => row.effect !== 0);
}

/**
 * The link to the transactions of a "2026-10" month narrowed by filters of the feed. The period is "custom":
 * without it the feed shows the current month whatever the dates are.
 */
export function monthFeedLink(month: string, filters: Record<string, string | number | boolean>): string {
  const first = dayjs(`${month}-01`);
  const query = new URLSearchParams({
    period: 'custom',
    from: isoDate(first),
    to: isoDate(first.endOf('month')),
  });
  Object.entries(filters).forEach(([key, value]) => query.set(key, String(value)));
  return `/transactions?${query.toString()}`;
}
