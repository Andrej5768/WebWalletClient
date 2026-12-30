import type { Page } from '@playwright/test';
import * as data from './data';
import type { Schemas } from './data';

/**
 * What the mocked backend answers with: the heavy account of `data.ts`, a new account with nothing in it, a server
 * that fails every request for data, or nobody signed in.
 */
export type Profile = 'heavy' | 'empty' | 'error' | 'guest';

/** Gets the query of the request and the changing part of the path (the month of a budget). */
type Handler = (query: URLSearchParams, param: string) => unknown;

/** A reply other than 200 with a body. */
class Reply {
  constructor(
    readonly status: number,
    readonly body: unknown = {},
  ) {}
}

const session: Record<string, Handler> = {
  'POST /api/v1/auth/refresh': () => ({ accessToken: 't', tokenType: 'Bearer', expiresIn: 900 }),
  'GET /api/v1/auth/options': () => ({ googleSignIn: true, demo: true, googleWebClientId: null }),
  'GET /api/v1/me': () => data.user,
};

/** A page of the feed, newest first: the period of the page, or everything for the overview. */
function feed(query: URLSearchParams): Schemas['PageResponseTransactionResponse'] {
  const from = query.get('from');
  const to = query.get('to');
  const found = data.transactions.filter((item) => (!from || item.date >= from) && (!to || item.date <= to));
  const page = Number(query.get('page') ?? 0);
  const size = Number(query.get('size') ?? 50);
  return {
    items: found.slice(page * size, (page + 1) * size),
    page,
    size,
    totalItems: found.length,
    totalPages: Math.ceil(found.length / size),
  };
}

const heavy: Record<string, Handler> = {
  ...session,
  'GET /api/v1/accounts': () => data.accounts,
  'GET /api/v1/accounts/summary': () => data.summary,
  'GET /api/v1/categories': () => data.categories,
  'GET /api/v1/payees': () => data.payees,
  'GET /api/v1/tags': () => data.tags,
  'GET /api/v1/transactions': feed,
  'GET /api/v1/transactions/transfer-pairs': () => data.transferPairs,
  'GET /api/v1/reports/income-expense': (query) => data.incomeExpense(query.get('from')!, query.get('to')!),
  'GET /api/v1/reports/spending': (query) => data.spending(query.get('from')!, query.get('to')!),
  'GET /api/v1/budget': (query) => data.budgetPlan(query.get('from')!, query.get('to')!),
  'GET /api/v1/budget/{month}': (_query, month) => data.budgetMonth(month),
  'GET /api/v1/forecast': () => data.forecast,
  'GET /api/v1/recurring': () => data.recurring,
  'GET /api/v1/recurring/occurrences': () => data.occurrences,
  'GET /api/v1/goals': () => data.goals,
  'GET /api/v1/debts': () => data.debts,
  'GET /api/v1/banks/monobank': () => data.monobank,
};

const noRows = { currency: 'UAH', unconvertedCurrencies: [] };
const noSummary: Schemas['AccountSummaryResponse'] = {
  ...noRows,
  netWorth: 0,
  available: 0,
  availableWithCredit: 0,
  readyToAssign: 0,
};
const noFeed: Schemas['PageResponseTransactionResponse'] = {
  items: [],
  page: 0,
  size: 50,
  totalItems: 0,
  totalPages: 0,
};
const noGoals: Schemas['GoalsResponse'] = { ...noRows, saved: 0, target: 0, monthlyNeeded: 0, goals: [] };
const noDebts: Schemas['DebtsResponse'] = { ...noRows, accountId: null, people: [] };

/** A new account, as far as the pages drawn empty ask: transactions and accounts. */
const empty: Record<string, Handler> = {
  ...session,
  'GET /api/v1/accounts': () => [],
  'GET /api/v1/accounts/summary': () => noSummary,
  'GET /api/v1/categories': () => [],
  'GET /api/v1/payees': () => [],
  'GET /api/v1/tags': () => [],
  'GET /api/v1/transactions': () => noFeed,
  'GET /api/v1/recurring/occurrences': () => [],
  'GET /api/v1/goals': () => noGoals,
  'GET /api/v1/debts': () => noDebts,
  'GET /api/v1/banks/monobank': () => new Reply(404, { code: 'NOT_FOUND' }),
};

const guest: Record<string, Handler> = {
  ...session,
  'POST /api/v1/auth/refresh': () => new Reply(401),
};

const profiles: Record<Profile, Record<string, Handler>> = { heavy, empty, guest, error: session };

/** "GET /api/v1/budget/2026-11" is the handler "GET /api/v1/budget/{month}" with the month as its parameter. */
function match(handlers: Record<string, Handler>, method: string, path: string): [Handler, string] | null {
  const exact = handlers[`${method} ${path}`];
  if (exact) return [exact, ''];
  const cut = path.lastIndexOf('/');
  const param = path.slice(cut + 1);
  const handler = /^\d{4}-\d{2}$/.test(param) && handlers[`${method} ${path.slice(0, cut)}/{month}`];
  return handler ? [handler, param] : null;
}

/**
 * Answers every request to the API from a profile and lets nothing out to the network. Returns the requests no
 * handler knew: a page that asks for something new must get it added here, not a silent 404.
 */
export async function mockApi(page: Page, profile: Profile, language: 'uk' | 'en'): Promise<string[]> {
  const unexpected: string[] = [];
  // The language of the profile wins over the one the browser remembers, so the profile speaks the one asked for
  const handlers = { ...profiles[profile], 'GET /api/v1/me': () => ({ ...data.user, locale: language }) };
  await page.route(
    (url) => url.protocol.startsWith('http') && url.hostname !== 'localhost',
    (route) => route.abort(),
  );
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const key = `${request.method()} ${url.pathname}`;
    const found = match(handlers, request.method(), url.pathname);
    let reply: Reply;
    if (found) {
      const body = found[0](url.searchParams, found[1]);
      reply = body instanceof Reply ? body : new Reply(200, body);
    } else if (profile === 'error') {
      // What the backend sends when it fails, in the language of the request
      const english = (request.headers()['accept-language'] ?? '').startsWith('en');
      reply = new Reply(500, {
        title: 'Internal Server Error',
        status: 500,
        code: 'INTERNAL_ERROR',
        detail: english ? 'Unexpected error occurred' : 'Сталася неочікувана помилка',
      });
    } else {
      unexpected.push(key);
      reply = new Reply(501, { code: 'NOT_MOCKED', detail: key });
    }
    await route.fulfill({
      status: reply.status,
      contentType: reply.status < 400 ? 'application/json' : 'application/problem+json',
      body: JSON.stringify(reply.body),
    });
  });
  return unexpected;
}
