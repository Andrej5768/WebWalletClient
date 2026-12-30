import {
  ActionIcon,
  Alert,
  Button,
  Card,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftRight, ChevronLeft, ChevronRight, CopyPlus, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { ProblemAlert, QueryError, UnconvertedAlert } from '../components/feedback';
import { Figure } from '../components/Figure';
import { formatMonthTitle } from '../lib/format';
import { formatMoney } from '../lib/money';
import { monthKey } from '../lib/periods';
import { assign, budgetChanged, copyPreviousMonth, useBudget } from './api';
import { usePhone } from '../lib/usePhone';
import { MonthList } from './MonthList';
import { MoveMoneyModal } from './MoveMoneyModal';
import { OutsidePlan } from './OutsidePlan';
import { flatEnvelopes, outsidePlanRows, parseMonth } from './model';
import { assignMany, planRange, usePlan } from './plan';
import { PlanTable } from './PlanTable';

export function BudgetPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const month = parseMonth(params.get('month'));
  const key = monthKey(month);
  const budget = useBudget(key);
  const range = planRange();
  // A phone shows one month as a list: the table of 25 months needs a wide screen.
  const phone = usePhone();
  const plan = usePlan(range.from, range.to);
  const [moving, setMoving] = useState<{ from?: number; to?: number } | null>(null);

  const currency = budget.data?.currency ?? 'UAH';
  const rows = budget.data?.categories ?? [];
  const envelopes = flatEnvelopes(rows);
  const overspent = envelopes.filter((row) => row.available < 0);
  const ready = budget.data?.readyToAssign ?? 0;
  // A server that is not updated yet sends a month without this part
  const outside = budget.data?.outsidePlan;
  // A minus the plan alone does not explain is explained under the plan: the hint sends there
  const readyHint =
    ready > 0
      ? 'budget.readyPositive'
      : ready === 0
        ? 'budget.readyZero'
        : outside && outsidePlanRows(outside).length > 0
          ? 'budget.readyNegativeOutside'
          : 'budget.readyNegative';
  // The card shows the income the table shows. What else moved the free money (transfers to a deposit, spending
  // without a category) is listed under the plan, in "Outside the plan".
  const incomeNote = budget.data?.plannedIncome
    ? t('budget.plannedIncome', { amount: formatMoney(budget.data.plannedIncome, currency) })
    : undefined;

  const update = useMutation({
    mutationFn: ({ month, categoryId, assigned }: { month: string; categoryId: number; assigned: number }) =>
      assign(month, categoryId, assigned),
    onSuccess: (updated) => budgetChanged(queryClient, updated),
    meta: { errorShown: true },
  });
  const updateMany = useMutation({
    mutationFn: ({ month, plans }: { month: string; plans: { categoryId: number; assigned: number }[] }) =>
      assignMany(month, plans),
    onSuccess: (updated) => budgetChanged(queryClient, updated),
    meta: { errorShown: true },
  });
  const copyPrevious = useMutation({
    mutationFn: (month: string) => copyPreviousMonth(month),
    onSuccess: (updated) => budgetChanged(queryClient, updated),
    meta: { errorShown: true },
  });

  const select = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === range.current) next.delete('month');
    else next.set('month', value);
    setParams(next, { replace: true });
  };
  const go = (offset: number) => select(monthKey(month.add(offset, 'month')));

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Group gap="xs">
          <Title order={1} size="h2">
            {t('nav.budget')}
          </Title>
          <Group gap={2} ml="sm">
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t('budget.previousMonth')}
              onClick={() => go(-1)}
            >
              <ChevronLeft size={18} />
            </ActionIcon>
            <Text fw={500} miw={140} ta="center">
              {formatMonthTitle(month)}
            </Text>
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t('budget.nextMonth')}
              onClick={() => go(1)}
            >
              <ChevronRight size={18} />
            </ActionIcon>
            {key !== range.current && (
              <Button variant="subtle" size="xs" ml={4} onClick={() => select(range.current)}>
                {t('budget.thisMonth')}
              </Button>
            )}
          </Group>
        </Group>
        <Group gap="sm">
          <Button
            variant="default"
            leftSection={<CopyPlus size={16} />}
            disabled={!budget.isSuccess}
            loading={copyPrevious.isPending}
            onClick={() => copyPrevious.mutate(key)}
          >
            {t('budget.copyPrevious')}
          </Button>
          <Button
            leftSection={<ArrowLeftRight size={16} />}
            disabled={!budget.isSuccess}
            onClick={() => setMoving({})}
          >
            {t('budget.move')}
          </Button>
        </Group>
      </Group>

      <QueryError error={budget.error} onRetry={() => void budget.refetch()} />

      <Card withBorder radius="md" padding="lg">
        <Group justify="space-between" wrap="wrap" gap="md">
          <Stack gap={2}>
            <Text size="sm" c="dimmed" fw={500}>
              {t('budget.readyToAssign')}
            </Text>
            <Text
              className={`num ${ready < 0 ? 'expense' : 'income'}`}
              fz={{ base: 26, sm: 32 }}
              fw={600}
              lh={1.1}
            >
              {budget.data ? formatMoney(ready, currency) : '—'}
            </Text>
          </Stack>
          <Text size="sm" c="dimmed" maw={460}>
            {t(readyHint)}
          </Text>
        </Group>
      </Card>

      <SimpleGrid cols={{ base: 2, lg: 4 }} spacing="sm">
        <Figure label={t('budget.inflow')} value={money(budget.data?.income, currency)} note={incomeNote} />
        <Figure label={t('budget.assigned')} value={money(budget.data?.assigned, currency)} />
        <Figure
          label={t('budget.spent')}
          value={money(budget.data ? -budget.data.activity : undefined, currency)}
          // The figure is the spending of the categories; the rest is a row of "Outside the plan" far below
          note={
            outside?.uncategorizedSpending
              ? t('budget.uncategorizedSpent', {
                  amount: formatMoney(outside.uncategorizedSpending, currency),
                })
              : undefined
          }
        />
        <Figure label={t('budget.available')} value={money(budget.data?.available, currency)} />
      </SimpleGrid>

      <UnconvertedAlert currencies={budget.data?.unconvertedCurrencies} />
      {overspent.length > 0 && (
        <Alert color="red" variant="light" icon={<TriangleAlert size={18} />}>
          {/* One line: the categories and their amounts are the red rows of the table below */}
          <Group justify="space-between" wrap="nowrap" gap="sm">
            <Text size="sm">
              {t('budget.overspent', {
                count: overspent.length,
                amount: formatMoney(
                  overspent.reduce((sum, row) => sum + row.available, 0),
                  currency,
                ),
              })}
            </Text>
            <Button
              size="xs"
              variant="default"
              style={{ flexShrink: 0 }}
              onClick={() => setMoving({ to: overspent[0]!.categoryId })}
            >
              {t('budget.cover')}
            </Button>
          </Group>
        </Alert>
      )}
      <ProblemAlert error={update.error ?? updateMany.error ?? copyPrevious.error ?? plan.error} />

      {phone ? (
        budget.data ? (
          <MonthList
            budget={budget.data}
            month={month}
            editable={key >= range.current}
            onAssign={(categoryId, assigned) => update.mutate({ month: key, categoryId, assigned })}
          />
        ) : (
          <Skeleton height={420} radius="md" />
        )
      ) : (
        <PlanTable
          plan={plan.data}
          loading={plan.isLoading}
          current={range.current}
          selected={key}
          onSelect={select}
          actions={{
            assign: (month, categoryId, assigned) => update.mutate({ month, categoryId, assigned }),
            assignMany: (month, plans) => updateMany.mutate({ month, plans }),
            copyPrevious: (month) => copyPrevious.mutate(month),
          }}
        />
      )}
      {budget.data && outside && (
        <OutsidePlan key={key} budget={budget.data} month={month} onOpenMonth={select} />
      )}

      {moving && (
        <MoveMoneyModal
          month={key}
          envelopes={envelopes}
          currency={currency}
          initial={moving}
          onClose={() => setMoving(null)}
        />
      )}
    </Stack>
  );
}

const money = (value: number | undefined, currency: string) =>
  value === undefined ? '—' : formatMoney(value, currency);
