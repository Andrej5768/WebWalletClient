import dayjs from 'dayjs';
import type { components } from '../../src/api/schema';

// A heavy account for looking at screens: many accounts with long names in three currencies, a year of
// transactions, a budget with overspent and untouched envelopes, goals, a connected bank. Everything here is
// invented and built from the constants below, so two runs give the same pictures.

export type Schemas = components['schemas'];

/** The moment the screens are looked at: the clock of the page is fixed to it and every date is counted from it. */
export const NOW = '2026-11-18T09:30:00+02:00';
export const TODAY = '2026-11-18';

type Currency = 'UAH' | 'USD' | 'EUR';
const RATES: Record<Currency, number> = { UAH: 1, USD: 42.15, EUR: 48.9 };

const today = dayjs(TODAY);
const round = (value: number) => Math.round(value * 100) / 100;
const iso = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');
const monthOf = (date: string) => date.slice(0, 7);
const inBase = (amount: number, currency: string) => round(amount * RATES[currency as Currency]);

/** The same sequence of numbers 0..1 on every run (mulberry32). */
function sequence(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const user: Schemas['UserResponse'] = {
  id: 1,
  email: 'olena@example.com',
  firstName: 'Олена',
  lastName: 'Коваль',
  emailVerified: true,
  baseCurrency: 'UAH',
  locale: 'uk',
  role: 'USER',
  createdAt: '2025-10-02T08:00:00Z',
  demo: false,
  demoExpiresAt: null,
  googleEmail: null,
  hasPassword: true,
  recoveryCodesLeft: 0,
  twoFactorEnabled: false,
};

// Accounts: names of 35–40 characters, the smallest and the largest balances the app has to fit.

type AccountType = Schemas['AccountResponse']['type'];
const BUDGETED: AccountType[] = ['CASH', 'CARD', 'CREDIT_CARD', 'FOP'];

function account(
  id: number,
  name: string,
  type: AccountType,
  currency: Currency,
  balance: number,
  overrides: Partial<Schemas['AccountResponse']> = {},
): Schemas['AccountResponse'] {
  return {
    id,
    name,
    type,
    currency,
    balance,
    balanceInBase: inBase(balance, currency),
    openingBalance: 0,
    creditLimit: null,
    availableCredit: null,
    interestRate: null,
    inBudget: BUDGETED.includes(type),
    archived: false,
    sortOrder: id,
    operations: 0,
    ...overrides,
  };
}

const accountList: Schemas['AccountResponse'][] = [
  account(1, 'Картка для щоденних витрат і продуктів', 'CARD', 'UAH', 18452.37),
  account(2, 'Зарплатна картка універсального банку', 'CARD', 'UAH', 96310.4),
  account(3, 'Валютна картка для подорожей і підписок', 'CARD', 'USD', 2140.18),
  account(4, 'Єврова картка для бронювань та квитків', 'CARD', 'EUR', 815.6),
  account(5, 'Рахунок ФОП третьої групи для клієнтів', 'FOP', 'UAH', 284900),
  account(6, 'Валютний рахунок ФОП для інвойсів у USD', 'FOP', 'USD', 12400),
  account(7, 'Готівка в гаманці та вдома на дрібниці', 'CASH', 'UAH', 3275.5),
  account(8, 'Готівкові долари у сейфі на чорний день', 'CASH', 'USD', 5000),
  account(9, 'Готівкові євро після літньої відпустки', 'CASH', 'EUR', 0.01),
  account(10, 'Кредитна картка з пільговим періодом 62', 'CREDIT_CARD', 'UAH', -37412.55, {
    creditLimit: 100000,
    availableCredit: 62587.45,
    interestRate: 37.2,
  }),
  account(11, 'Банка «Відпустка в горах на Новий рік»', 'SAVINGS', 'UAH', 64000),
  account(12, 'Банка «Ремонт кухні та нова техніка 26»', 'SAVINGS', 'UAH', 151300.75),
  account(13, 'Депозит на дванадцять місяців під 14,5 %', 'DEPOSIT', 'UAH', 1234567.89, {
    interestRate: 14.5,
  }),
  account(14, 'Строковий депозит у доларах до березня', 'DEPOSIT', 'USD', 8300, { interestRate: 2.1 }),
  account(15, 'Кредит на автомобіль у банку до 2029 р.', 'LOAN', 'UAH', -412300, { interestRate: 9.9 }),
  account(16, 'Борги знайомих за спільні покупки, їжу', 'DEBT', 'UAH', 4200),
  account(17, 'Брокерський рахунок для акцій і фондів', 'INVESTMENT', 'USD', 23817.44),
  account(18, 'Європейські облігації на пенсію до 2050', 'INVESTMENT', 'EUR', 9120.3),
  account(19, 'Стара зарплатна картка, закрита торік', 'CARD', 'UAH', 0, { archived: true }),
];

// Categories: a tree as people keep it, with one long name.

type Color = Schemas['CategoryResponse']['color'];
type Necessity = Schemas['CategoryResponse']['necessity'];

function category(
  id: number,
  name: string,
  icon: string,
  color: Color,
  children: [number, string, string][] = [],
  overrides: Partial<Schemas['CategoryResponse']> = {},
): Schemas['CategoryResponse'] {
  const base = {
    kind: 'EXPENSE' as const,
    necessity: null as Necessity,
    carryOver: false,
    archived: false,
    ...overrides,
  };
  return {
    ...base,
    id,
    name,
    icon,
    color,
    parentId: null,
    sortOrder: id,
    children: children.map(([childId, childName, childIcon], index) => ({
      ...base,
      id: childId,
      name: childName,
      icon: childIcon,
      color,
      parentId: id,
      sortOrder: index,
      children: [],
    })),
  };
}

const needs = { necessity: 'NEEDS' as Necessity };
const wants = { necessity: 'WANTS' as Necessity };
const income = { kind: 'INCOME' as const };

export const categories: Schemas['CategoryResponse'][] = [
  category(
    1,
    'Продукти',
    'shopping-cart',
    'green',
    [
      [101, 'Супермаркет', 'shopping-cart'],
      [102, 'Ринок і фермерські продукти', 'shopping-basket'],
      [103, 'Доставка їжі додому', 'package'],
    ],
    needs,
  ),
  category(
    2,
    'Кафе та ресторани',
    'utensils',
    'orange',
    [
      [201, 'Кава', 'coffee'],
      [202, 'Обіди на роботі', 'utensils'],
    ],
    wants,
  ),
  category(
    3,
    'Житло',
    'house',
    'blue',
    [
      [301, 'Оренда', 'key-round'],
      [302, 'Комунальні послуги', 'zap'],
      [303, 'Інтернет і зв’язок', 'wifi'],
      [304, 'Ремонт і меблі', 'wrench'],
    ],
    needs,
  ),
  category(
    4,
    'Транспорт',
    'car',
    'indigo',
    [
      [401, 'Пальне', 'fuel'],
      [402, 'Таксі', 'car-taxi-front'],
      [403, 'Громадський транспорт', 'bus'],
      [404, 'Обслуговування авто', 'wrench'],
    ],
    needs,
  ),
  category(
    5,
    'Здоров’я',
    'heart-pulse',
    'red',
    [
      [501, 'Аптека', 'pill'],
      [502, 'Лікарі та аналізи', 'stethoscope'],
      [503, 'Спорт', 'dumbbell'],
    ],
    needs,
  ),
  category(
    6,
    'Розваги',
    'clapperboard',
    'violet',
    [
      [601, 'Підписки', 'repeat'],
      [602, 'Кіно й концерти', 'popcorn'],
      [603, 'Ігри', 'gamepad-2'],
    ],
    wants,
  ),
  category(7, 'Одяг і взуття', 'shirt', 'pink', [], wants),
  category(8, 'Подорожі', 'plane', 'cyan', [], { ...wants, carryOver: true }),
  category(9, 'Діти', 'baby', 'amber', [], needs),
  category(10, 'Домашні тварини', 'paw-print', 'lime', [], needs),
  category(11, 'Подарунки', 'gift', 'teal', [], wants),
  category(12, 'Освіта', 'graduation-cap', 'slate', [], { ...wants, carryOver: true }),
  category(13, 'Податки та збори', 'receipt', 'slate', [], needs),
  category(14, 'Благодійність і допомога волонтерським фондам', 'heart-handshake', 'red', [], wants),
  category(20, 'Зарплата', 'briefcase', 'green', [], income),
  category(21, 'Дохід ФОП', 'coins', 'teal', [], income),
  category(22, 'Відсотки й кешбек', 'percent', 'blue', [], income),
  category(23, 'Повернення боргів і подарунки', 'undo-2', 'violet', [], income),
];

export const tags: Schemas['TagResponse'][] = [
  { id: 1, name: 'відпустка', color: 'cyan' },
  { id: 2, name: 'робота', color: 'indigo' },
  { id: 3, name: 'повернуть', color: 'orange' },
  { id: 4, name: 'подарунок', color: 'pink' },
  { id: 5, name: 'ремонт', color: 'amber' },
  { id: 6, name: 'податкова знижка', color: 'green' },
];

/** What is bought, where, from which account and for how much: the everyday spending of a month. */
const SPENDING: { categoryId: number; payees: string[]; accounts: number[]; from: number; to: number }[] = [
  {
    categoryId: 101,
    payees: ['Супермаркет «Кошик»', 'Гіпермаркет «Велика тарілка» на Окружній'],
    accounts: [1, 10],
    from: 180,
    to: 2400,
  },
  { categoryId: 102, payees: ['Ринок «Привокзальний»'], accounts: [7], from: 90, to: 900 },
  { categoryId: 103, payees: ['Доставка «Швидка ложка»'], accounts: [1], from: 240, to: 780 },
  {
    categoryId: 201,
    payees: ['Кав’ярня «Зерно і молоко»', 'Кіоск із кавою біля метро'],
    accounts: [1, 7],
    from: 55,
    to: 165,
  },
  { categoryId: 202, payees: ['Їдальня «Домашні обіди»'], accounts: [1], from: 140, to: 320 },
  { categoryId: 401, payees: ['АЗС «Західний напрямок»'], accounts: [10, 2], from: 800, to: 2600 },
  { categoryId: 402, payees: ['Таксі «Жовтий шашка»'], accounts: [1], from: 95, to: 410 },
  { categoryId: 403, payees: ['Міський транспорт'], accounts: [1], from: 8, to: 30 },
  { categoryId: 501, payees: ['Аптека «Подорожник і ромашка»'], accounts: [1, 2], from: 60, to: 1400 },
  { categoryId: 503, payees: ['Спортзал «Пружина»'], accounts: [2], from: 900, to: 900 },
  { categoryId: 602, payees: ['Кінотеатр «Екран»'], accounts: [1], from: 180, to: 640 },
  { categoryId: 7, payees: ['Магазин одягу «Шафа»'], accounts: [10], from: 400, to: 5200 },
  { categoryId: 9, payees: ['Дитячий магазин «Каруселя»'], accounts: [2], from: 150, to: 3100 },
  { categoryId: 10, payees: ['Зоомагазин «Хвіст і вуса»'], accounts: [1], from: 220, to: 1700 },
  { categoryId: 304, payees: ['Будівельний гіпермаркет «Рівень»'], accounts: [10], from: 300, to: 9800 },
];

/** Card payments the bank brought this month and nobody has given a category yet. */
const UNSORTED = [
  'Супермаркет «Кошик»',
  'Термінал 4411 на вулиці Шевченка',
  'Оплата частинами: побутова техніка',
  'Кав’ярня «Зерно і молоко»',
  'Переказ на картку',
  'Інтернет-магазин електроніки та аксесуарів для дому',
  'Паркомат у центрі',
  'Квітковий кіоск',
  'АЗС «Західний напрямок»',
  'Аптека «Подорожник і ромашка»',
  'Поповнення мобільного',
  'Пекарня «Тепла скоринка»',
];

const payeeIds = new Map<string, number>();
function payeeOf(name: string): Schemas['NamedResponse'] {
  if (!payeeIds.has(name)) payeeIds.set(name, payeeIds.size + 1);
  return { id: payeeIds.get(name)!, name };
}

type Transaction = Schemas['TransactionResponse'];
const currencyOf = (accountId: number) => accountList.find((item) => item.id === accountId)!.currency;

function buildTransactions(): Transaction[] {
  const next = sequence(20261118);
  const pick = <T>(items: T[]): T => items[Math.floor(next() * items.length)]!;
  const between = (from: number, to: number) => round(from + next() * (to - from));
  const list: Transaction[] = [];

  const add = (
    date: dayjs.Dayjs,
    type: Transaction['type'],
    accountId: number,
    amount: number,
    payee: string | null,
    categoryId: number | null,
    overrides: Partial<Transaction> = {},
  ) => {
    if (date.isAfter(today)) return;
    const id = list.length + 1;
    list.push({
      id,
      type,
      date: iso(date),
      accountId,
      amount,
      currency: currencyOf(accountId),
      toAccountId: null,
      toAmount: null,
      toCurrency: null,
      originalAmount: null,
      originalCurrency: null,
      payee: payee ? payeeOf(payee) : null,
      comment: null,
      splits: categoryId == null ? [] : [{ id, categoryId, amount, comment: null }],
      tagIds: [],
      source: 'MANUAL',
      adjustment: false,
      createdAt: `${iso(date)}T10:00:00Z`,
      recurring: null,
      ...overrides,
    });
  };
  const transfer = (date: dayjs.Dayjs, from: number, to: number, amount: number, toAmount = amount) =>
    add(date, 'TRANSFER', from, amount, null, null, {
      toAccountId: to,
      toAmount,
      toCurrency: currencyOf(to),
    });

  // Thirteen months, the last one up to today.
  for (let back = 12; back >= 0; back--) {
    const month = today.startOf('month').subtract(back, 'month');
    const day = (number: number) => month.date(Math.min(number, month.daysInMonth()));

    add(day(5), 'INCOME', 2, 48200, 'ТОВ «Північний вітер»', 20, { tagIds: [2] });
    add(day(20), 'INCOME', 2, 36150.5, 'ТОВ «Північний вітер»', 20, { tagIds: [2] });
    add(day(12), 'INCOME', 5, between(60000, 140000), 'Клієнт за договором № 17', 21);
    add(day(1), 'INCOME', 13, 0.01, 'Відсотки за депозитом', 22);
    add(day(1), 'EXPENSE', 2, 21000, 'Оренда квартири', 301, {
      recurring: { id: 1, name: 'Оренда квартири', dueDate: iso(day(1)) },
    });
    add(day(8), 'EXPENSE', 2, between(1800, 4600), 'Комунальні послуги', 302);
    add(day(10), 'EXPENSE', 1, 450, 'Домашній інтернет', 303, {
      recurring: { id: 2, name: 'Домашній інтернет', dueDate: iso(day(10)) },
    });
    add(day(15), 'EXPENSE', 3, 11.99, 'Підписка на музику', 601);
    add(day(17), 'EXPENSE', 3, 22.5, 'Хмарне сховище й пошта', 601, { tagIds: [2] });
    transfer(day(25), 2, 15, 9840);
    transfer(day(6), 2, 11, 5000);
    transfer(day(21), 2, 1, 15000);
    if (back % 3 === 0) transfer(day(22), 5, 6, 42150, 1000);

    // Everyday spending, a row or two a day.
    for (let index = 0; index < 22; index++) {
      const item = pick(SPENDING);
      add(
        day(1 + Math.floor(next() * 28)),
        'EXPENSE',
        pick(item.accounts),
        between(item.from, item.to),
        pick(item.payees),
        item.categoryId,
      );
    }
  }

  // This month: what a person sees first. Splits, a foreign purchase, a debt, the extremes of an amount.
  const day = (number: number) => today.date(number);
  add(day(16), 'EXPENSE', 10, 6480.4, 'Гіпермаркет «Велика тарілка» на Окружній', 101, {
    splits: [
      { id: 9001, categoryId: 101, amount: 4210.4, comment: null },
      { id: 9002, categoryId: 10, amount: 1470, comment: 'Корм на місяць' },
      { id: 9003, categoryId: 11, amount: 800, comment: null },
    ],
    comment: 'Закупівля на два тижні, корм для кота й подарунок племінниці на день народження',
    tagIds: [4, 6],
  });
  add(day(14), 'EXPENSE', 4, 164.3, 'Бронювання житла на зимові свята', 8, {
    originalAmount: 189,
    originalCurrency: 'USD',
    tagIds: [1],
  });
  add(day(13), 'EXPENSE', 9, 0.01, 'Округлення решти', 11);
  add(day(11), 'INCOME', 16, 1500, 'Сусід із третього поверху', 23, { tagIds: [3] });
  transfer(day(17), 5, 13, 1234567.89);
  transfer(day(9), 2, 3, 21075, 500);
  add(day(7), 'EXPENSE', 1, 730, null, 14, { comment: 'Збір на генератор для лікарні' });

  // Thirty-four rows the bank brought without a category, three of them today.
  for (let index = 0; index < 34; index++) {
    const date = day(index < 3 ? 18 : 1 + ((index * 5) % 17));
    add(
      date,
      'EXPENSE',
      index % 4 === 0 ? 10 : 1,
      between(18, 3200),
      UNSORTED[index % UNSORTED.length]!,
      null,
      { source: 'MONOBANK' },
    );
  }
  // Two of them have a twin on another account: the feed offers to join them into a transfer.
  add(day(16), 'EXPENSE', 1, 4000, 'Переказ на картку', null, { source: 'MONOBANK' });
  add(day(16), 'INCOME', 2, 4000, 'Переказ з картки', null, { source: 'MONOBANK' });

  return list.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

export const transactions = buildTransactions();

/** The two halves of one transfer the bank brought as an expense and an income. */
export const transferPairs: Schemas['TransferPairResponse'][] = (() => {
  const expense = transactions.find(
    (item) => item.payee?.name === 'Переказ на картку' && item.amount === 4000,
  )!;
  const income = transactions.find((item) => item.payee?.name === 'Переказ з картки')!;
  return [{ date: expense.date, expenseId: expense.id, incomeId: income.id, difference: 0, exact: true }];
})();

export const accounts: Schemas['AccountResponse'][] = accountList.map((item) => ({
  ...item,
  operations: transactions.filter((row) => row.accountId === item.id || row.toAccountId === item.id).length,
}));

export const payees: Schemas['NamedResponse'][] = [...payeeIds].map(([name, id]) => ({ id, name }));

const total = (items: Schemas['AccountResponse'][]) =>
  round(items.reduce((sum, item) => sum + (item.balanceInBase ?? 0), 0));
const active = accounts.filter((item) => !item.archived);
const everyday = active.filter((item) => item.inBudget);

export const summary: Schemas['AccountSummaryResponse'] = {
  currency: 'UAH',
  netWorth: total(active),
  available: total(everyday.filter((item) => item.type !== 'CREDIT_CARD')),
  availableWithCredit: round(total(everyday) + 100000),
  readyToAssign: -3180.25,
  unconvertedCurrencies: [],
};

// Reports are counted from the same transactions, so the figures of the overview agree with the feed.

const accountName = (accountId: number) => accounts.find((item) => item.id === accountId)?.name ?? '';
const flat = categories.flatMap((item) => [item, ...item.children]);
const nameOf = (categoryId: number) => flat.find((item) => item.id === categoryId)?.name ?? '';

/** Spending (positive) or income of each category in the months of a range, in the base currency. */
function turnover(type: 'EXPENSE' | 'INCOME', from: string, to: string) {
  const byCategory = new Map<number, number>();
  let uncategorized = 0;
  transactions
    .filter((item) => item.type === type && item.date >= from && item.date <= to)
    .forEach((item) => {
      if (item.splits.length === 0) uncategorized += inBase(item.amount, item.currency);
      item.splits.forEach((split) => {
        const id = split.categoryId!;
        byCategory.set(id, (byCategory.get(id) ?? 0) + inBase(split.amount, item.currency));
      });
    });
  const sum = [...byCategory.values()].reduce((a, b) => a + b, uncategorized);
  return { byCategory, uncategorized: round(uncategorized), total: round(sum) };
}

const monthsBetween = (from: string, to: string) => {
  const months: string[] = [];
  for (
    let month = dayjs(`${monthOf(from)}-01`);
    monthOf(iso(month)) <= monthOf(to);
    month = month.add(1, 'month')
  )
    months.push(monthOf(iso(month)));
  return months;
};
const monthRange = (month: string): [string, string] => [
  `${month}-01`,
  iso(dayjs(`${month}-01`).endOf('month')),
];

export function incomeExpense(from: string, to: string): Schemas['IncomeExpenseResponse'] {
  const of = (start: string, end: string) => {
    const earned = turnover('INCOME', start, end).total;
    const spent = turnover('EXPENSE', start, end).total;
    const net = round(earned - spent);
    return { income: earned, expense: spent, net, savingsRate: earned > 0 ? round(net / earned) : null };
  };
  return {
    currency: 'UAH',
    from,
    to,
    ...of(from, to),
    months: monthsBetween(from, to).map((month) => ({ month, ...of(...monthRange(month)) })),
    unconvertedCurrencies: [],
  };
}

export function spending(from: string, to: string): Schemas['SpendingResponse'] {
  const spent = turnover('EXPENSE', from, to);
  const share = (amount: number) => (spent.total > 0 ? round(amount / spent.total) : 0);
  const row = (categoryId: number, amount: number, children: Schemas['CategorySpending'][] = []) => ({
    categoryId,
    name: nameOf(categoryId),
    amount: round(amount),
    share: share(amount),
    children,
  });
  const groups = categories
    .filter((item) => item.kind === 'EXPENSE')
    .map((item) => {
      const children = item.children
        .map((child) => row(child.id, spent.byCategory.get(child.id) ?? 0))
        .filter((child) => child.amount > 0);
      const own = spent.byCategory.get(item.id) ?? 0;
      return row(item.id, own + children.reduce((sum, child) => sum + child.amount, 0), children);
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  return {
    currency: 'UAH',
    from,
    to,
    total: spent.total,
    uncategorized: spent.uncategorized,
    categories: groups,
    unconvertedCurrencies: [],
  };
}

// The budget: the same plan per category every month since January, while spending varies, so some envelopes run
// over and some, like education, have a plan nobody touched.

const PLANS: Record<number, number> = {
  101: 14000,
  102: 2500,
  103: 2000,
  201: 600,
  202: 2500,
  301: 21000,
  302: 4500,
  303: 450,
  304: 3000,
  401: 9000,
  402: 1500,
  403: 400,
  404: 2000,
  501: 2500,
  502: 3000,
  503: 900,
  601: 1500,
  602: 1200,
  603: 500,
  7: 4000,
  8: 12000,
  9: 5000,
  10: 2500,
  11: 3000,
  12: 6000,
  13: 4750,
  14: 1000,
  20: 84350.5,
  21: 100000,
  22: 500,
  23: 0,
};
const planOf = (categoryId: number, month: string) => (month >= '2026-01' ? (PLANS[categoryId] ?? 0) : 0);

export function budgetMonth(month: string): Schemas['MonthResponse'] {
  const [from, to] = monthRange(month);
  const spent = turnover('EXPENSE', from, to);
  const earned = turnover('INCOME', from, to);
  const envelope = (item: Schemas['CategoryResponse']) => {
    const ownAssigned = planOf(item.id, month);
    const ownActivity = -round(spent.byCategory.get(item.id) ?? 0);
    return { ownAssigned, ownActivity, ownAvailable: round(ownAssigned + ownActivity) };
  };
  const rows: Schemas['CategoryRow'][] = categories
    .filter((item) => item.kind === 'EXPENSE')
    .map((item) => {
      const own = envelope(item);
      const children = item.children.map((child) => {
        const mine = envelope(child);
        return {
          categoryId: child.id,
          name: child.name,
          parentId: item.id,
          archived: false,
          children: [],
          ...mine,
          assigned: mine.ownAssigned,
          activity: mine.ownActivity,
          available: mine.ownAvailable,
        };
      });
      const sum = (pick: (row: (typeof children)[number]) => number, start: number) =>
        round(children.reduce((all, child) => all + pick(child), start));
      return {
        categoryId: item.id,
        name: item.name,
        parentId: null,
        archived: false,
        children,
        ...own,
        assigned: sum((child) => child.assigned, own.ownAssigned),
        activity: sum((child) => child.activity, own.ownActivity),
        available: sum((child) => child.available, own.ownAvailable),
      };
    });
  const incomeRows: Schemas['IncomeRow'][] = categories
    .filter((item) => item.kind === 'INCOME')
    .map((item) => {
      const planned = planOf(item.id, month);
      const received = round(earned.byCategory.get(item.id) ?? 0);
      return {
        categoryId: item.id,
        name: item.name,
        parentId: null,
        archived: false,
        children: [],
        planned,
        received,
        ownPlanned: planned,
        ownReceived: received,
      };
    });
  const assigned = round(rows.reduce((sum, row) => sum + row.assigned, 0));
  return {
    month,
    currency: 'UAH',
    assigned,
    activity: round(rows.reduce((sum, row) => sum + row.activity, 0)),
    available: round(rows.reduce((sum, row) => sum + row.available, 0)),
    categories: rows,
    income: earned.total,
    // Part of the income went to the deposit and the jar, outside the budget accounts
    inflow: round(Math.max(0, earned.total - 5000)),
    incomeCategories: incomeRows,
    plannedIncome: round(incomeRows.reduce((sum, row) => sum + row.planned, 0)),
    readyToAssign: summary.readyToAssign,
    uncategorizedIncome: earned.uncategorized,
    unconvertedCurrencies: [],
    outsidePlan: outsidePlan(
      spent.uncategorized,
      round(earned.total - assigned - spent.uncategorized - summary.readyToAssign),
    ),
  };
}

/**
 * What a month holds outside its plan: transfers to the jars, the deposits and the broker and back, overspending
 * brought from the month before, and the accounts outside the budget, with the longest names and both ends of the
 * amounts. `unplanned` is what the free money of the month lacks besides its plan and the spending without a
 * category: the transfers are sized so that the rows of the card add up to the figure above them.
 */
function outsidePlan(uncategorizedSpending: number, unplanned: number): Schemas['OutsidePlan'] {
  const moved = (accountId: number, amount: number) => ({ accountId, name: accountName(accountId), amount });
  const turned = (accountId: number, income: number, spending: number) => ({
    accountId,
    name: accountName(accountId),
    income,
    spending,
  });
  const sum = <T>(items: T[], pick: (item: T) => number) =>
    round(items.reduce((total, item) => total + pick(item), 0));
  const overspentEnvelopes = [
    { categoryId: 301, name: nameOf(301), amount: 1284.5 },
    { categoryId: 402, name: nameOf(402), amount: 0.01 },
  ];
  const carriedOverspending = sum(overspentEnvelopes, (item) => item.amount);
  const out = [moved(12, 15000), moved(11, 4000), moved(17, 2500), moved(18, 1200.5), moved(14, 800)];
  // unplanned = moved out - moved in + carried overspending: the deposit takes or gives what is left
  const rest = round(unplanned - carriedOverspending - sum(out, (item) => item.amount));
  const movedOutTo = [moved(13, Math.max(40000, rest)), ...out];
  const movedInFrom = rest < 40000 ? [moved(14, round(40000 - rest))] : [];
  const offBudgetAccounts = [
    turned(13, 1234567.89, 1180000),
    turned(17, 3120.4, 412),
    turned(15, 0, 9800),
    turned(12, 151.3, 0),
    turned(11, 64.2, 0),
    turned(18, 412.75, 86.4),
    turned(14, 17.43, 0),
    turned(16, 0, 0.01),
  ];
  return {
    uncategorizedSpending,
    movedOut: sum(movedOutTo, (item) => item.amount),
    movedOutTo,
    movedIn: sum(movedInFrom, (item) => item.amount),
    movedInFrom,
    carriedOverspending,
    overspentEnvelopes,
    offBudgetIncome: sum(offBudgetAccounts, (item) => item.income),
    offBudgetSpending: sum(offBudgetAccounts, (item) => item.spending),
    offBudgetAccounts,
  };
}

export function budgetPlan(from: string, to: string): Schemas['BudgetPlanResponse'] {
  const months = monthsBetween(`${from}-01`, `${to}-01`);
  const current = monthOf(TODAY);
  const turnovers = months.map((month) => ({
    month,
    spent: turnover('EXPENSE', ...monthRange(month)),
    earned: turnover('INCOME', ...monthRange(month)),
  }));
  const averageMonths = months.filter((month) => month < current).slice(-3);

  const rowsOf = (kind: 'EXPENSE' | 'INCOME'): Schemas['BudgetPlanRow'][] => {
    const actual = (categoryId: number, month: string) => {
      const found = turnovers.find((item) => item.month === month)!;
      return round((kind === 'EXPENSE' ? found.spent : found.earned).byCategory.get(categoryId) ?? 0);
    };
    const average = (categoryId: number) =>
      round(
        averageMonths.reduce((sum, month) => sum + actual(categoryId, month), 0) /
          (averageMonths.length || 1),
      );
    const leaf = (item: Schemas['CategoryResponse']): Schemas['BudgetPlanRow'] => ({
      categoryId: item.id,
      name: item.name,
      parentId: item.parentId,
      archived: false,
      carryOver: item.carryOver,
      children: [],
      average: average(item.id),
      ownAverage: average(item.id),
      months: months.map((month) => {
        const plan = planOf(item.id, month);
        const done = actual(item.id, month);
        return { month, plan, actual: done, ownPlan: plan, ownActual: done };
      }),
    });
    return categories
      .filter((item) => item.kind === kind)
      .map((item) => {
        const own = leaf(item);
        const children = item.children.map(leaf);
        const all = [own, ...children];
        return {
          ...own,
          children,
          average: round(all.reduce((sum, row) => sum + row.ownAverage, 0)),
          months: own.months.map((cell, index) => ({
            ...cell,
            plan: round(all.reduce((sum, row) => sum + row.months[index]!.ownPlan, 0)),
            actual: round(all.reduce((sum, row) => sum + row.months[index]!.ownActual, 0)),
          })),
        };
      });
  };

  const expenses = rowsOf('EXPENSE');
  const incomes = rowsOf('INCOME');
  const planned = (rows: Schemas['BudgetPlanRow'][], index: number) =>
    round(rows.reduce((sum, row) => sum + row.months[index]!.plan, 0));
  return {
    currency: 'UAH',
    months,
    averageMonths,
    expenses,
    income: incomes,
    totals: turnovers.map((item, index) => ({
      month: item.month,
      expenses: item.spent.total,
      income: item.earned.total,
      plannedExpenses: planned(expenses, index),
      plannedIncome: planned(incomes, index),
      uncategorizedExpenses: item.spent.uncategorized,
      uncategorizedIncome: item.earned.uncategorized,
    })),
    unconvertedCurrencies: [],
  };
}

// Planned payments, the forecast drawn from them, goals, debts and the connected bank.

function recurringOf(
  id: number,
  name: string,
  accountId: number,
  amount: number,
  categoryId: number | null,
  nextDate: string,
  overrides: Partial<Schemas['RecurringResponse']> = {},
): Schemas['RecurringResponse'] {
  return {
    id,
    name,
    type: 'EXPENSE',
    accountId,
    amount,
    currency: currencyOf(accountId),
    toAccountId: null,
    toAmount: null,
    toCurrency: null,
    categoryId,
    payee: null,
    comment: null,
    frequency: 'MONTHLY',
    interval: 1,
    startDate: '2026-01-01',
    endDate: null,
    autoCreate: false,
    variableAmount: false,
    tolerance: 10,
    nextDate,
    ...overrides,
  };
}

export const recurring: Schemas['RecurringResponse'][] = [
  recurringOf(1, 'Оренда квартири', 2, 21000, 301, '2026-12-01'),
  recurringOf(2, 'Домашній інтернет', 1, 450, 303, '2026-12-10'),
  recurringOf(3, 'Комунальні послуги за жовтень і листопад', 2, 4300, 302, '2026-11-15', {
    variableAmount: true,
  }),
  recurringOf(4, 'Платіж за кредитом на авто', 2, 9840, null, '2026-11-25', {
    type: 'TRANSFER',
    toAccountId: 15,
    toAmount: 9840,
    toCurrency: 'UAH',
    autoCreate: true,
  }),
  recurringOf(5, 'Страхування автомобіля на наступний рік', 2, 18600, 404, '2026-11-28', {
    frequency: 'YEARLY',
  }),
  recurringOf(6, 'Абонемент у спортзал', 2, 900, 503, '2026-11-20'),
  recurringOf(7, 'Зарплата, друга частина', 2, 36150.5, 20, '2026-11-20', { type: 'INCOME' }),
  recurringOf(8, 'Єдиний податок і внесок за квартал', 5, 14250, 13, '2026-11-19', { interval: 3 }),
];

export const occurrences: Schemas['OccurrenceResponse'][] = recurring
  .filter((item) => item.nextDate! <= iso(today.add(1, 'month')))
  .map((item) => ({
    recurringId: item.id,
    name: item.name,
    date: item.nextDate!,
    status: 'PENDING' as const,
    overdue: item.nextDate! < TODAY,
    type: item.type,
    accountId: item.accountId,
    amount: item.amount,
    currency: item.currency,
    toAccountId: item.toAccountId,
    toAmount: item.toAmount,
    categoryId: item.categoryId,
    payee: null,
    autoCreate: item.autoCreate,
    variableAmount: item.variableAmount,
    transactionId: null,
  }))
  .sort((a, b) => a.date.localeCompare(b.date));

export const forecast: Schemas['ForecastResponse'] = (() => {
  const balance = summary.available;
  const dailySpending = 2350;
  const events: Schemas['ForecastEvent'][] = occurrences
    .filter((item) => monthOf(item.date) === monthOf(TODAY))
    .map((item) => ({
      recurringId: item.recurringId,
      name: item.name,
      date: item.date,
      overdue: item.overdue,
      categoryId: item.categoryId,
      amount: item.type === 'INCOME' ? item.amount : -item.amount,
    }));
  const days: Schemas['ForecastDay'][] = [];
  // The days already lived: counted back from the balance of today by what was spent and earned
  let running = balance;
  for (let date = today; !date.isBefore(today.startOf('month')); date = date.subtract(1, 'day')) {
    const rows = transactions.filter((item) => item.date === iso(date) && item.type !== 'TRANSFER');
    days.unshift({
      date: iso(date),
      balance: round(running),
      actual: true,
      operations: rows.slice(0, 4).map((item) => ({
        id: item.id,
        name: item.payee?.name ?? null,
        categoryId: item.splits[0]?.categoryId ?? null,
        amount: item.type === 'INCOME' ? item.amount : -item.amount,
      })),
    });
    running -= rows.reduce(
      (sum, item) => sum + inBase(item.type === 'INCOME' ? item.amount : -item.amount, item.currency),
      0,
    );
  }
  // The days ahead: the usual spending of a day and the planned payments, overdue ones tomorrow
  running = balance;
  const tomorrow = iso(today.add(1, 'day'));
  for (let date = today.add(1, 'day'); !date.isAfter(today.endOf('month')); date = date.add(1, 'day')) {
    const due = events.filter((item) => (item.date > TODAY ? item.date : tomorrow) === iso(date));
    running += due.reduce((sum, item) => sum + item.amount, 0) - dailySpending;
    days.push({
      date: iso(date),
      balance: round(running),
      actual: false,
      operations: due.map((item) => ({
        id: item.recurringId,
        name: item.name,
        categoryId: item.categoryId,
        amount: item.amount,
      })),
    });
  }
  const ahead = days.filter((item) => !item.actual);
  const lowest = ahead.reduce((least, item) => (item.balance < least.balance ? item : least), ahead[0]!);
  return {
    currency: 'UAH',
    today: TODAY,
    balance,
    dailySpending,
    days,
    events,
    lowest,
    unconvertedCurrencies: [],
  };
})();

function goal(
  id: number,
  name: string,
  targetAmount: number,
  saved: number,
  status: Schemas['GoalResponse']['status'],
  overrides: Partial<Schemas['GoalResponse']> = {},
): Schemas['GoalResponse'] {
  return {
    id,
    name,
    targetAmount,
    currency: 'UAH',
    targetDate: null,
    accountId: null,
    saved,
    remaining: round(Math.max(0, targetAmount - saved)),
    progress: round(Math.min(1, saved / targetAmount)),
    startDate: '2026-01-10',
    startAmount: 0,
    expected: null,
    monthsLeft: null,
    monthlyNeeded: null,
    status,
    achievedOn: null,
    icon: null,
    color: null,
    sortOrder: id,
    ...overrides,
  };
}

const goalList: Schemas['GoalResponse'][] = [
  goal(1, 'Відпустка в горах на Новий рік усією родиною', 90000, 64000, 'ON_TRACK', {
    targetDate: '2026-12-25',
    accountId: 11,
    monthsLeft: 1,
    monthlyNeeded: 26000,
    expected: 61000,
    icon: 'plane',
    color: 'cyan',
  }),
  goal(2, 'Ремонт кухні та нова техніка', 320000, 151300.75, 'BEHIND', {
    targetDate: '2027-04-01',
    accountId: 12,
    monthsLeft: 5,
    monthlyNeeded: 33739.85,
    expected: 198000,
    icon: 'wrench',
    color: 'amber',
  }),
  goal(3, 'Перший внесок за квартиру', 1500000, 1234567.89, 'ON_TRACK', {
    targetDate: '2027-09-01',
    accountId: 13,
    monthsLeft: 10,
    monthlyNeeded: 26543.21,
    expected: 1200000,
    icon: 'house',
    color: 'blue',
  }),
  goal(4, 'Курс англійської для дитини', 18000, 6000, 'OVERDUE', {
    targetDate: '2026-10-01',
    monthsLeft: 0,
    icon: 'graduation-cap',
    color: 'violet',
  }),
  goal(5, 'Подушка безпеки на шість місяців', 400000, 400000, 'ACHIEVED', {
    achievedOn: '2026-08-14',
    icon: 'shield',
    color: 'green',
  }),
  goal(6, 'Новий ноутбук для роботи', 85000, 12500, 'NO_DATE', { icon: 'laptop', color: 'indigo' }),
];

export const goals: Schemas['GoalsResponse'] = {
  currency: 'UAH',
  saved: round(goalList.reduce((sum, item) => sum + item.saved, 0)),
  target: round(goalList.reduce((sum, item) => sum + item.targetAmount, 0)),
  monthlyNeeded: round(goalList.reduce((sum, item) => sum + (item.monthlyNeeded ?? 0), 0)),
  goals: goalList,
  unconvertedCurrencies: [],
};

export const debts: Schemas['DebtsResponse'] = {
  currency: 'UAH',
  accountId: 16,
  people: [
    {
      payeeId: payeeOf('Сусід із третього поверху').id,
      name: 'Сусід із третього поверху',
      balance: 3500,
      operations: 4,
      lastDate: '2026-11-11',
    },
    { payeeId: 901, name: 'Колега з відділу продажів', balance: 1200, operations: 2, lastDate: '2026-10-30' },
    { payeeId: 902, name: 'Двоюрідний брат', balance: -500, operations: 3, lastDate: '2026-09-02' },
    { payeeId: 903, name: 'Майстер із ремонту', balance: 0, operations: 6, lastDate: '2026-06-19' },
  ],
  unconvertedCurrencies: [],
};

function link(
  id: number,
  title: string,
  currency: Currency,
  accountId: number | null,
  balance: number | null,
  difference = 0,
): Schemas['LinkResponse'] {
  return {
    id,
    title,
    currency,
    accountId,
    accountName: accounts.find((item) => item.id === accountId)?.name ?? null,
    balance,
    bankBalance: balance == null ? round(1840.6 * id) : round(balance + difference),
    difference: accountId == null ? null : difference,
    syncedUntil: '2026-11-18T07:15:00Z',
  };
}

/** A connected bank with seven cards and three jars: linked, not linked, and two that differ from the bank. */
export const monobank: Schemas['ConnectionResponse'] = {
  clientName: 'Олена Коваль',
  connectedAt: '2026-03-02T16:40:00Z',
  syncMode: 'INTERVAL',
  dailyAt: '09:00:00',
  windowStart: '08:00:00',
  windowEnd: '23:00:00',
  webhook: false,
  lastError: null,
  lastRequestAt: '2026-11-18T07:15:00Z',
  nextRequestAt: '2026-11-18T08:15:00Z',
  nextSyncAt: '2026-11-18T08:15:00Z',
  accounts: [
    link(1, 'Чорна картка · 4821', 'UAH', 1, 18452.37, -1249.5),
    link(2, 'Біла картка · 7730', 'UAH', 2, 96310.4),
    link(3, 'Платинова кредитна картка · 6402', 'UAH', 10, -37412.55, 310),
    link(4, 'Валютна картка USD · 2218', 'USD', 3, 2140.18),
    link(5, 'Валютна картка EUR · 9054', 'EUR', 4, 815.6),
    link(6, 'Картка ФОП · 3377', 'UAH', 5, 284900),
    link(7, 'Банка «Відпустка в горах на Новий рік»', 'UAH', 11, 64000),
    link(8, 'Банка «Ремонт кухні та нова техніка 26»', 'UAH', 12, 151300.75),
    link(9, 'Банка «Подарунки рідним до зимових свят»', 'UAH', null, null),
    link(10, 'Дитяча картка · 1195', 'UAH', null, null),
  ],
};
