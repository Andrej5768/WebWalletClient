import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import i18n from '../i18n';
import { outsidePlanOf } from '../test/fixtures';
import { plain, renderWithProviders } from '../test/render';
import type { MonthBudget, OutsidePlan as OutsidePlanData } from './model';
import { OutsidePlan } from './OutsidePlan';

const month = dayjs('2026-10-01');
const feed = '/transactions?period=custom&from=2026-10-01&to=2026-10-31';

function show(outsidePlan: Partial<OutsidePlanData>, onOpenMonth: (month: string) => void = () => {}) {
  const budget: MonthBudget = {
    month: '2026-10',
    currency: 'UAH',
    readyToAssign: 0,
    inflow: 0,
    assigned: 0,
    activity: 0,
    available: 0,
    plannedIncome: 0,
    income: 0,
    uncategorizedIncome: 0,
    incomeCategories: [],
    unconvertedCurrencies: [],
    categories: [],
    outsidePlan: outsidePlanOf(outsidePlan),
  };
  return renderWithProviders(<OutsidePlan budget={budget} month={month} onOpenMonth={onOpenMonth} />);
}

/** The card under a heading. */
const card = (name: string) =>
  screen.getByRole('heading', { name }).closest<HTMLElement>('.mantine-Card-root')!;

it('draws nothing for a month without anything outside the plan', () => {
  show({});

  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

it('shows only the rows with a sum, each with the sign of its effect on the free money', () => {
  show({
    uncategorizedSpending: 1250.5,
    movedIn: 2000,
    movedInFrom: [{ accountId: 8, name: 'Банка на відпустку', amount: 2000 }],
  });

  const rows = within(card('Поза планом'));
  expect(rows.getByText('Ці суми теж змінюють «Вільно після плану»')).toBeInTheDocument();
  const uncategorized = rows.getByRole('link', { name: /Витрати без категорії/ });
  expect(plain(uncategorized.textContent)).toMatch(/[-−]1 250,50 ₴/);
  expect(uncategorized).toHaveTextContent('Дайте їм категорію');
  expect(uncategorized).toHaveAttribute('href', `${feed}&type=EXPENSE&uncategorized=1&inBudget=true`);
  expect(plain(rows.getByRole('button', { name: /Переказано в бюджет/ }).textContent)).toMatch(
    /\+2 000,00 ₴/,
  );
  expect(rows.queryByText('Переказано з бюджету')).not.toBeInTheDocument();
  expect(rows.queryByText(/Перевитрата за/)).not.toBeInTheDocument();
  // No account outside the budget had income or spending: the second card is not drawn
  expect(screen.queryByRole('heading', { name: 'Рахунки поза бюджетом' })).not.toBeInTheDocument();
});

it('unfolds the money moved off the budget into the accounts that got it', async () => {
  show({
    movedOut: 19000,
    movedOutTo: [
      { accountId: 7, name: 'Депозит', amount: 15000 },
      { accountId: 9, name: 'Брокер', amount: 4000 },
    ],
  });

  const row = screen.getByRole('button', { name: /Переказано з бюджету/ });
  expect(plain(row.textContent)).toMatch(/[-−]19 000,00 ₴/);
  expect(row).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('link', { name: /Депозит/ })).not.toBeInTheDocument();

  await userEvent.click(row);

  expect(row).toHaveAttribute('aria-expanded', 'true');
  const deposit = await screen.findByRole('link', { name: /Депозит/ });
  expect(plain(deposit.textContent)).toBe('Депозит15 000,00 ₴');
  expect(deposit).toHaveAttribute('href', `${feed}&type=TRANSFER&accountId=7`);
  expect(screen.getByRole('link', { name: /Брокер/ })).toHaveAttribute(
    'href',
    `${feed}&type=TRANSFER&accountId=9`,
  );

  // The keyboard folds it back: the row is a button
  row.focus();
  await userEvent.keyboard('{Enter}');
  expect(row).toHaveAttribute('aria-expanded', 'false');
});

it('unfolds the overspending of last month into its envelopes and offers that month', async () => {
  const onOpenMonth = vi.fn();
  show(
    {
      carriedOverspending: 340,
      overspentEnvelopes: [{ categoryId: 3, name: 'Кафе', amount: 340 }],
    },
    onOpenMonth,
  );

  // The month the overspending came from is named, as the language writes it in a sentence
  const row = screen.getByRole('button', { name: /Перевитрата за вересень/ });
  expect(plain(row.textContent)).toMatch(/[-−]340,00 ₴/);
  await userEvent.click(row);

  const open = await screen.findByRole('button', { name: 'Відкрити вересень 2026' });
  expect(plain(screen.getByText('Кафе').closest('div')!.textContent)).toBe('Кафе340,00 ₴');
  expect(
    screen.getByText('Категорії з перенесенням: їхня перевитрата переходить на цей місяць.'),
  ).toBeInTheDocument();
  // An envelope is not a link: the month it belongs to is opened by the button under it
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  await userEvent.click(open);
  expect(onOpenMonth).toHaveBeenCalledWith('2026-09');
});

it('names the months in English as English writes them', async () => {
  await i18n.changeLanguage('en');
  show({ carriedOverspending: 340, overspentEnvelopes: [{ categoryId: 3, name: 'Cafe', amount: 340 }] });

  await userEvent.click(screen.getByRole('button', { name: /Overspent in September/ }));

  expect(await screen.findByRole('button', { name: 'Open September 2026' })).toBeInTheDocument();
});

it('lists the accounts outside the budget with their income and spending', () => {
  show({
    offBudgetIncome: 12500,
    offBudgetSpending: 3400,
    offBudgetAccounts: [
      { accountId: 7, name: 'Депозит', income: 12000, spending: 0 },
      { accountId: 9, name: 'Брокер', income: 500, spending: 3400 },
    ],
  });

  // Nothing moved the free money: only the card of the accounts is drawn
  expect(screen.queryByRole('heading', { name: 'Поза планом' })).not.toBeInTheDocument();
  const rows = within(card('Рахунки поза бюджетом'));
  expect(rows.getByText('Огляд рахує ці суми, бюджет — ні')).toBeInTheDocument();
  // Income carries a plus and its colour, spending a minus in plain ink: in the totals and in every account
  expect(plain(rows.getByText('Дохід').parentElement!.textContent)).toMatch(/^Дохід\+12 500,00 ₴$/);
  expect(plain(rows.getByText('Витрати').parentElement!.textContent)).toMatch(/^Витрати[-−]3 400,00 ₴$/);
  expect(rows.getByText(/\+12\s500,00/)).toHaveClass('income');
  expect(rows.getAllByText(/[-−]3\s400,00/)[0]).not.toHaveClass('income', 'expense');

  const deposit = rows.getByRole('link', { name: /Депозит/ });
  expect(plain(deposit.textContent)).toMatch(/^Депозит\+12 000,00 ₴$/);
  expect(deposit).toHaveAttribute('href', `${feed}&accountId=7`);
  const broker = rows.getByRole('link', { name: /Брокер/ });
  expect(plain(broker.textContent)).toMatch(/^Брокер\+500,00 ₴ [-−]3 400,00 ₴$/);
  expect(within(broker).getByText(/\+500,00/)).toHaveClass('income');
});
