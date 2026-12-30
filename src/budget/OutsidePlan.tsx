import { Card, Collapse, SimpleGrid, Text, UnstyledButton } from '@mantine/core';
import type dayjs from 'dayjs';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { formatMonthName } from '../lib/format';
import { formatMoney } from '../lib/money';
import { monthKey } from '../lib/periods';
import { monthFeedLink, outsidePlanRows, type MonthBudget } from './model';
import classes from './monthList.module.css';

/** The heading of a card: what it lists and how that relates to the figures above. */
function Heading({ title, note }: { title: string; note: string }) {
  return (
    <div className={`${classes.section} ${classes.heading}`}>
      <Text component="h2" size="xs" fw={600} c="dimmed" tt="uppercase">
        {title}
      </Text>
      <Text size="xs" c="dimmed">
        {note}
      </Text>
    </div>
  );
}

/** A name with its sum and, for a row that needs it, a note under them. Spans: it also stands inside a link. */
function Pair({
  name,
  sum,
  note,
  strong,
}: {
  name: string;
  sum: ReactNode;
  note?: string;
  /** A row of the card itself; the accounts and envelopes it unfolds into are plain. */
  strong?: boolean;
}) {
  return (
    <span className={classes.lineBody}>
      <span className={classes.pair}>
        <Text span size="sm" fw={strong ? 500 : undefined} className={classes.pairName}>
          {name}
        </Text>
        <Text span size="sm" fw={strong ? 600 : undefined} className={`num ${classes.pairSum}`}>
          {sum}
        </Text>
      </span>
      {note && (
        <Text span size="xs" c="dimmed" display="block">
          {note}
        </Text>
      )}
    </span>
  );
}

/** A line that opens the transactions it sums up. */
function LinkLine({ to, nested, children }: { to: string; nested?: boolean; children: ReactNode }) {
  return (
    <UnstyledButton
      component={Link}
      to={to}
      className={`${classes.line} ${classes.action} ${nested ? classes.nested : ''}`}
    >
      {children}
      <ChevronRight size={16} className={classes.lineIcon} aria-hidden />
    </UnstyledButton>
  );
}

/** A row that unfolds into what its sum is made of. */
function Unfolding({ name, sum, children }: { name: string; sum: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <>
      <UnstyledButton
        className={`${classes.line} ${classes.action}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <Pair name={name} sum={sum} strong />
        <Chevron size={16} className={classes.lineIcon} aria-hidden />
      </UnstyledButton>
      <Collapse expanded={open} id={id}>
        {children}
      </Collapse>
    </>
  );
}

/**
 * What changed the free money of a month without being in its plan (spending without a category, transfers to and
 * from accounts outside the budget, overspending brought from the previous month), each with its effect on that
 * money, and next to it the income and spending of the accounts outside the budget, which the budget does not count
 * at all. A row leads to its transactions or unfolds into its accounts.
 */
export function OutsidePlan({
  budget,
  month,
  onOpenMonth,
}: {
  budget: MonthBudget;
  month: dayjs.Dayjs;
  /** Shows another "2026-10" month on the page. */
  onOpenMonth(month: string): void;
}) {
  const { t } = useTranslation();
  const outside = budget.outsidePlan;
  const rows = outsidePlanRows(outside);
  const accounts = outside.offBudgetAccounts;
  if (!rows.length && !accounts.length) return null;

  const key = monthKey(month);
  const previous = month.subtract(1, 'month');
  const money = (value: number) => formatMoney(value, budget.currency);
  const signed = (value: number) => formatMoney(value, budget.currency, { signed: true });
  // Income with a plus in its colour, spending with a minus in plain ink: the pair looks the same in the totals of
  // the card and in the lines of its accounts.
  const income = (value: number) => <span className={value > 0 ? 'income' : undefined}>{signed(value)}</span>;
  const spending = (value: number) => <span>{signed(-value)}</span>;
  /** A line that opens nothing keeps the place of the chevron, so its sum stands in the column of the others. */
  const noChevron = <span className={classes.lineIcon} />;

  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md" style={{ alignItems: 'start' }}>
      {rows.length > 0 && (
        <Card withBorder radius="md" padding={0}>
          <Heading title={t('budget.outside.title')} note={t('budget.outside.note')} />
          {rows.map((row) => {
            const name = t(`budget.outside.${row.kind}`, { month: formatMonthName(previous) });
            const sum = signed(row.effect);
            if (row.kind === 'uncategorized')
              return (
                <LinkLine
                  key={row.kind}
                  to={monthFeedLink(key, { type: 'EXPENSE', uncategorized: 1, inBudget: true })}
                >
                  <Pair name={name} sum={sum} note={t('budget.outside.uncategorizedNote')} strong />
                </LinkLine>
              );
            return (
              <Unfolding key={row.kind} name={name} sum={sum}>
                {row.parts.map((part) =>
                  row.kind === 'carriedOverspending' ? (
                    <div key={part.id} className={`${classes.line} ${classes.nested}`}>
                      <Pair name={part.name} sum={money(part.amount)} />
                      {noChevron}
                    </div>
                  ) : (
                    <LinkLine
                      key={part.id}
                      to={monthFeedLink(key, { type: 'TRANSFER', accountId: part.id })}
                      nested
                    >
                      <Pair name={part.name} sum={money(part.amount)} />
                    </LinkLine>
                  ),
                )}
                {row.kind === 'carriedOverspending' && (
                  <Text size="xs" c="dimmed" className={`${classes.line} ${classes.nested}`}>
                    {t('budget.outside.carriedNote')}
                  </Text>
                )}
                {row.kind === 'carriedOverspending' && (
                  <UnstyledButton
                    className={`${classes.line} ${classes.action} ${classes.nested}`}
                    onClick={() => onOpenMonth(monthKey(previous))}
                  >
                    <Text span size="sm" c="var(--ww-accent-text)" className={classes.lineBody}>
                      {t('budget.outside.openMonth', {
                        month: formatMonthName(previous),
                        year: previous.year(),
                      })}
                    </Text>
                    <ChevronRight size={16} className={classes.lineIcon} aria-hidden />
                  </UnstyledButton>
                )}
              </Unfolding>
            );
          })}
        </Card>
      )}

      {accounts.length > 0 && (
        <Card withBorder radius="md" padding={0}>
          <Heading title={t('budget.outside.accounts')} note={t('budget.outside.accountsNote')} />
          <div className={classes.line}>
            <Pair name={t('budget.outside.income')} sum={income(outside.offBudgetIncome)} strong />
            {noChevron}
          </div>
          <div className={classes.line}>
            <Pair name={t('budget.outside.spending')} sum={spending(outside.offBudgetSpending)} strong />
            {noChevron}
          </div>
          {accounts.map((account) => (
            <LinkLine key={account.accountId} to={monthFeedLink(key, { accountId: account.accountId })}>
              <Pair
                name={account.name}
                sum={
                  <>
                    {account.income !== 0 && income(account.income)}
                    {account.income !== 0 && account.spending !== 0 && ' '}
                    {account.spending !== 0 && spending(account.spending)}
                  </>
                }
              />
            </LinkLine>
          ))}
        </Card>
      )}
    </SimpleGrid>
  );
}
