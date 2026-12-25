import { Alert, Anchor, Button, Card, Group, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useAccountsSummary, useCategoriesById, useMonobankStatus, useTransactions } from '../api/queries';
import { useBudget } from '../budget/api';
import { flatEnvelopes, monthProgress, spentShare } from '../budget/model';
import { Amount } from '../components/Amount';
import { CategoryIcon } from '../components/CategoryIcon';
import { QueryError } from '../components/feedback';
import { Figure, ShareBar } from '../components/Figure';
import { formatMonthTitle } from '../lib/format';
import { formatMoney } from '../lib/money';
import { mantineColor } from '../lib/palette';
import { isoDate, kyivToday, monthKey, periodOf } from '../lib/periods';
import { useIncomeExpense, useSpending } from '../reports/api';
import { IncomeExpenseChart } from '../reports/IncomeExpenseChart';
import { displayCategory, signedAmount } from '../transactions/model';
import classes from './dashboard.module.css';
import { ForecastCard } from './ForecastCard';

export function DashboardPage() {
  const { t } = useTranslation();
  const today = kyivToday();
  const month = today.startOf('month');
  const thisMonth = periodOf('month', today);
  const sixMonths = { from: isoDate(month.subtract(5, 'month')), to: thisMonth.to };

  const summary = useAccountsSummary();
  const monthly = useIncomeExpense(sixMonths);
  const spending = useSpending(thisMonth);
  const budget = useBudget(monthKey(month));
  const recent = useTransactions({ page: 0, size: 6 });
  const categoriesById = useCategoriesById();
  const monobank = useMonobankStatus();

  const currency = summary.data?.currency ?? 'UAH';
  const current = monthly.data?.months.find((item) => item.month === monthKey(month));
  const progress = monthProgress(month, today) ?? 1;
  const envelopes = flatEnvelopes(budget.data?.categories ?? [])
    .filter((row) => row.assigned > 0 || row.available < 0)
    .sort((a, b) => a.available - b.available)
    .slice(0, 6);
  const differences = (monobank.data?.accounts ?? []).filter((link) => (link.difference ?? 0) !== 0);
  const error = summary.error ?? monthly.error ?? spending.error ?? budget.error ?? recent.error;

  return (
    <Stack gap="lg" maw={1200}>
      <Stack gap={4}>
        <Title order={1} size="h2">
          {t('nav.dashboard')}
        </Title>
        <Text c="dimmed">{formatMonthTitle(month)}</Text>
      </Stack>
      <QueryError error={error} />

      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="sm">
        <Figure
          label={t('balance.netWorth.label')}
          amount={summary.data?.netWorth ?? 0}
          currency={currency}
        />
        <Figure
          label={t('dashboard.income')}
          amount={current?.income ?? 0}
          currency={currency}
          className="income"
        />
        <Figure
          label={t('dashboard.expense')}
          amount={current?.expense ?? 0}
          currency={currency}
          note={
            current?.savingsRate != null
              ? t('dashboard.savingsRate', { percent: Math.round(current.savingsRate * 100) })
              : undefined
          }
          className="expense"
        />
        <Card withBorder radius="md" padding="md" component={Link} to="/budget" className={classes.link}>
          <Text size="xs" c="dimmed" fw={500}>
            {t('budget.readyToAssign')}
          </Text>
          <Text
            className={`num ${(summary.data?.readyToAssign ?? 0) < 0 ? 'expense' : ''}`}
            fz={{ base: 18, sm: 22 }}
            style={{ overflowWrap: 'anywhere' }}
            fw={600}
            mt={4}
          >
            {formatMoney(summary.data?.readyToAssign ?? 0, currency)}
          </Text>
          <Text size="xs" c="dimmed" mt={2}>
            {t('dashboard.toEnvelopes')}
          </Text>
        </Card>
      </SimpleGrid>

      {differences.length > 0 && (
        <Alert color="yellow" variant="light" icon={<TriangleAlert size={18} />}>
          <Group justify="space-between" wrap="wrap" gap="sm">
            <Text size="sm">
              {t('dashboard.monobankDifference', {
                names: differences
                  .map(
                    (link) =>
                      `${link.accountName ?? link.title} ${formatMoney(link.difference ?? 0, link.currency, { signed: true })}`,
                  )
                  .join(', '),
              })}
            </Text>
            <Button size="xs" variant="default" component={Link} to="/accounts">
              {t('nav.accounts')}
            </Button>
          </Group>
        </Alert>
      )}

      <ForecastCard />

      <div className={classes.columns}>
        <Stack gap="md">
          <Card withBorder radius="md" padding="lg">
            <Group justify="space-between" mb="md">
              <Text component="h2" fw={600}>
                {t('reports.tabs.spending')}
              </Text>
              <Anchor component={Link} to="/reports" size="sm">
                {t('dashboard.allReports')}
              </Anchor>
            </Group>
            {spending.isLoading ? (
              <Skeleton height={200} />
            ) : (spending.data?.categories ?? []).length === 0 ? (
              <Text c="dimmed" size="sm">
                {t('reports.empty')}
              </Text>
            ) : (
              <Stack gap="sm">
                {(spending.data?.categories ?? []).slice(0, 6).map((row) => {
                  const info = row.categoryId != null ? categoriesById.get(row.categoryId) : undefined;
                  return (
                    <Group key={row.categoryId} gap="sm" wrap="nowrap">
                      <CategoryIcon icon={info?.icon} color={info?.color} size={28} />
                      <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                        <Group justify="space-between" wrap="nowrap">
                          <Text size="sm" truncate>
                            {row.name}
                          </Text>
                          <Text size="sm" className="num" fw={500}>
                            {formatMoney(row.amount, spending.data?.currency ?? currency)}
                          </Text>
                        </Group>
                        <ShareBar
                          share={row.share}
                          color={`var(--mantine-color-${mantineColor(info?.color)}-filled)`}
                        />
                      </Stack>
                    </Group>
                  );
                })}
              </Stack>
            )}
          </Card>

          <Card withBorder radius="md" padding="lg">
            <Text component="h2" fw={600} mb="md">
              {t('dashboard.sixMonths')}
            </Text>
            {monthly.isLoading ? (
              <Skeleton height={220} />
            ) : (
              <IncomeExpenseChart months={monthly.data?.months ?? []} currency={currency} height={220} />
            )}
          </Card>
        </Stack>

        <Stack gap="md">
          <Card withBorder radius="md" padding="lg">
            <Group justify="space-between" mb="md">
              <Text component="h2" fw={600}>
                {t('nav.budget')}
              </Text>
              <Anchor component={Link} to="/budget" size="sm">
                {t('dashboard.allEnvelopes')}
              </Anchor>
            </Group>
            {envelopes.length === 0 ? (
              <Text c="dimmed" size="sm">
                {t('dashboard.noEnvelopes')}
              </Text>
            ) : (
              <Stack gap="sm">
                {envelopes.map((row) => {
                  const share = spentShare(row);
                  const available = row.available;
                  return (
                    <Stack key={row.categoryId} gap={4}>
                      <Group justify="space-between" wrap="nowrap">
                        <Text size="sm" truncate>
                          {row.name}
                        </Text>
                        <Text size="sm" className={`num ${available < 0 ? 'expense' : ''}`} fw={500}>
                          {formatMoney(available, budget.data?.currency ?? currency)}
                        </Text>
                      </Group>
                      <ShareBar
                        share={share}
                        color={available < 0 ? 'var(--ww-expense)' : undefined}
                        marker={progress}
                      />
                    </Stack>
                  );
                })}
                <Text size="xs" c="dimmed">
                  {t('dashboard.paceHint')}
                </Text>
              </Stack>
            )}
          </Card>

          <Card withBorder radius="md" padding={0}>
            <Group justify="space-between" p="lg" pb="sm">
              <Text component="h2" fw={600}>
                {t('dashboard.recent')}
              </Text>
              <Anchor component={Link} to="/transactions" size="sm">
                {t('dashboard.allTransactions')}
              </Anchor>
            </Group>
            {recent.data?.items.length === 0 && (
              <Text c="dimmed" size="sm" px="lg" pb="lg">
                {t('dashboard.noTransactions')}
              </Text>
            )}
            {(recent.data?.items ?? []).map((transaction) => {
              const info = displayCategory(transaction, categoriesById);
              const amount = signedAmount(transaction);
              const transfer = transaction.type === 'TRANSFER';
              return (
                <Group
                  key={transaction.id}
                  renderRoot={(props) => <Link to={`/transactions?edit=${transaction.id}`} {...props} />}
                  px="lg"
                  py="xs"
                  gap="sm"
                  wrap="nowrap"
                  className={classes.recent}
                >
                  <CategoryIcon icon={info?.icon} color={info?.color} transfer={transfer} size={28} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text size="sm" fw={500} truncate>
                      {transaction.payee?.name ??
                        (transfer ? t('transactions.types.TRANSFER') : t('transactions.noPayee'))}
                    </Text>
                    <Text size="xs" c="dimmed" truncate>
                      {info?.path ?? (transfer ? '' : t('transactions.uncategorized'))}
                    </Text>
                  </div>
                  <Amount
                    size="sm"
                    value={amount}
                    currency={transaction.currency}
                    kind={transfer ? 'neutral' : 'signed'}
                  />
                </Group>
              );
            })}
          </Card>
        </Stack>
      </div>
    </Stack>
  );
}
