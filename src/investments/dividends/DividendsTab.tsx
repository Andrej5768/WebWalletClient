import { BarChart } from '@mantine/charts';
import { moneyAxis } from '../../components/chartAxis';
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  Group,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight, CircleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAccounts } from '../../api/queries';
import { Figure, ShareBar } from '../../components/Figure';
import { QueryError, UnconvertedAlert } from '../../components/feedback';
import { formatDayShort, formatMonthTitle, formatMonthShort, formatPercent } from '../../lib/format';
import { formatMoney } from '../../lib/money';
import { isoDate, kyivToday, monthKey, shiftMonth } from '../../lib/periods';
import { useDividends, type DividendEvent } from '../api';
import { CurrencySwitch } from '../CurrencySwitch';
import { useDisplayCurrency } from '../useDisplayCurrency';
import { useOpenOperation } from '../operations/useOpenOperation';
import { MonthCalendar } from './MonthCalendar';
import {
  monthsFrom,
  ofMonth,
  openingMonth,
  receivedByMonth,
  shortName,
  shortNameFont,
  STATUS_COLORS,
  STATUSES,
} from './model';
import { PaymentsList } from './PaymentsList';
import { chartArrival } from '../../lib/motion';

/** Expected payments warned about above the calendar at most. */
const MAX_WARNINGS = 3;

/**
 * Dividends and coupons of the brokerage accounts: the income of the next 12 months, a month calendar or list, and
 * what was received over the last 12 months.
 */
export function DividendsTab({ accountId }: { accountId?: number }) {
  const { t } = useTranslation();
  const openOperation = useOpenOperation();
  const display = useDisplayCurrency();
  const accounts = useAccounts();
  const today = useMemo(() => kyivToday(), []);
  const currentMonth = monthKey(today);
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  // Null until chosen: the calendar opens on the nearest month with payments
  const [chosenMonth, setMonth] = useState<string | null>(null);

  // A year back for what was received, a year ahead for the calendar
  const from = today.startOf('month').subtract(12, 'month').format('YYYY-MM-DD');
  const to = today.endOf('month').add(12, 'month').format('YYYY-MM-DD');
  const calendar = useDividends({
    accountId,
    from,
    to,
    currency: display.requested,
  });
  const accountNames = new Map((accounts.data ?? []).map((account) => [account.id, account.name]));

  if (calendar.isLoading) return <Skeleton height={480} radius="md" />;
  if (!calendar.data) return <QueryError error={calendar.error} onRetry={() => void calendar.refetch()} />;
  const data = calendar.data;
  const target = data.currency;
  const money = (value: number) => formatMoney(value, target);
  const events = data.events;

  if (events.length === 0) {
    return (
      <Text c="dimmed" py="xl">
        {t('invDividends.empty')}
      </Text>
    );
  }

  const month = chosenMonth ?? openingMonth(events, currentMonth);
  const label = (status: (typeof STATUSES)[number]) => t(`invDividends.status.${status}`);
  const chartData = monthsFrom(currentMonth, 13).map((key) => {
    const totals = data.months.find((item) => item.month === key);
    return {
      key,
      month: formatMonthShort(key),
      [label('RECEIVED')]: totals?.received ?? 0,
      [label('EXPECTED')]: totals?.expected ?? 0,
      [label('DECLARED')]: totals?.declared ?? 0,
      [label('FORECAST')]: totals?.forecast ?? 0,
    };
  });
  const past = monthsFrom(shiftMonth(currentMonth, -11), 12);
  const received = receivedByMonth(events, past);
  const maxPayer = Math.max(0, ...data.receivedByInstrument.map((item) => item.amount));
  const expected = events.filter((event) => event.status === 'EXPECTED').slice(-MAX_WARNINGS);
  const monthEvents = ofMonth(events, month);
  const monthTotal = monthEvents.reduce((sum, event) => sum + event.grossInTarget, 0);
  const minMonth = monthKey(dayjs(from));
  const maxMonth = monthKey(dayjs(to));
  const shift = (months: number) => setMonth(shiftMonth(month, months));

  // On the account that holds it, as a coupon for a bond
  const addDividend = (event: DividendEvent) =>
    openOperation({
      type: event.type === 'BOND' || event.type === 'GOVERNMENT_BOND' ? 'COUPON' : 'DIVIDEND',
      instrumentId: event.instrumentId,
      accountId: event.accountId,
    });
  const names = new Map(events.map((event) => [event.instrumentId, shortName(event)]));
  const fonts = new Map(events.map((event) => [event.instrumentId, shortNameFont(event)]));

  return (
    <Stack gap="md">
      <UnconvertedAlert currencies={data.unconvertedCurrencies} />
      <Group justify="space-between" align="center" wrap="wrap">
        <Text size="sm" c="dimmed" maw={720}>
          {t('invDividends.sources')}
        </Text>
        <CurrencySwitch label={t('invDividends.currency')} />
      </Group>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="sm">
        <Figure
          label={t('invDividends.next12')}
          count={data.next12Months}
          format={money}
          note={t('invDividends.next12Net', { amount: money(data.next12MonthsNet) })}
          className="income"
        />
        <Figure
          label={t('invDividends.monthly')}
          count={data.monthly}
          format={money}
          note={t('invDividends.monthlyNote')}
        />
        <Figure
          label={t('invDividends.yield')}
          value={formatPercent(data.yield)}
          note={t('invDividends.yieldNote')}
        />
        <Figure
          label={t('invDividends.yieldOnCost')}
          value={formatPercent(data.yieldOnCost)}
          note={t('invDividends.yieldOnCostNote')}
        />
      </SimpleGrid>

      <Card withBorder radius="md" padding="lg">
        <Text component="h2" fw={600}>
          {t('invDividends.chart')}
        </Text>
        <Text size="xs" c="dimmed" mb="sm">
          {t('invDividends.chartHint')}
        </Text>
        <BarChart
          role="img"
          barProps={chartArrival()}
          aria-label={t('invDividends.chartHint')}
          h={240}
          data={chartData}
          dataKey="month"
          type="stacked"
          series={STATUSES.map((status) => ({ name: label(status), color: STATUS_COLORS[status] }))}
          withLegend
          valueFormatter={money}
          yAxisProps={moneyAxis}
          gridAxis="y"
          tickLine="none"
          barChartProps={{
            onClick: (state) => {
              const index = Number(state?.activeTooltipIndex);
              const key = Number.isInteger(index) ? chartData[index]?.key : undefined;
              if (key) setMonth(key);
            },
          }}
        />
      </Card>

      {expected.map((event) => (
        <Alert
          key={`${event.date}-${event.instrumentId}-${event.accountId}`}
          color="yellow"
          variant="light"
          icon={<CircleAlert size={18} />}
          title={t('invDividends.expected', { symbol: shortName(event), date: formatDayShort(event.date) })}
        >
          <Group justify="space-between" wrap="wrap" gap="sm">
            <Text size="sm">{t('invDividends.expectedHint')}</Text>
            <Button size="xs" variant="default" onClick={() => addDividend(event)}>
              {t('invDividends.addDividend')}
            </Button>
          </Group>
        </Alert>
      ))}

      <Card withBorder radius="md" padding={0}>
        <Group justify="space-between" p="md" wrap="wrap">
          <Group gap="xs">
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t('invDividends.prevMonth')}
              disabled={month <= minMonth}
              onClick={() => shift(-1)}
            >
              <ChevronLeft size={18} />
            </ActionIcon>
            <Text fw={600} miw={150} ta="center" data-testid="calendar-month">
              {formatMonthTitle(dayjs(`${month}-01`))}
            </Text>
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t('invDividends.nextMonth')}
              disabled={month >= maxMonth}
              onClick={() => shift(1)}
            >
              <ChevronRight size={18} />
            </ActionIcon>
            <Badge
              variant="light"
              color={monthTotal > 0 ? 'green' : 'gray'}
              style={{ textTransform: 'none' }}
              title={t('invDividends.monthTotal')}
            >
              {formatMoney(monthTotal, target, { signed: monthTotal > 0 })}
            </Badge>
          </Group>
          <SegmentedControl
            size="xs"
            aria-label={t('invDividends.view')}
            value={view}
            onChange={(value) => setView(value as 'calendar' | 'list')}
            data={[
              { value: 'calendar', label: t('invDividends.calendar') },
              { value: 'list', label: t('invDividends.list') },
            ]}
          />
        </Group>
        {view === 'calendar' ? (
          <MonthCalendar month={month} events={monthEvents} currency={target} today={isoDate(today)} />
        ) : monthEvents.length === 0 ? (
          <Text c="dimmed" size="sm" px="md" pb="md">
            {t('invDividends.noPayments')}
          </Text>
        ) : (
          <PaymentsList events={monthEvents} currency={target} accountNames={accountNames} />
        )}
      </Card>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <Card withBorder radius="md" padding="lg">
          <Text component="h2" fw={600}>
            {t('invDividends.received')}
          </Text>
          <Text size="xs" c="dimmed" mb="sm">
            {t('invDividends.receivedNet', { amount: money(data.received12Months) })}
          </Text>
          <BarChart
            role="img"
            barProps={chartArrival()}
            aria-label={t('invDividends.receivedNet', { amount: money(data.received12Months) })}
            h={200}
            data={received.map((item) => ({
              month: formatMonthShort(item.month),
              [label('RECEIVED')]: item.amount,
            }))}
            dataKey="month"
            series={[{ name: label('RECEIVED'), color: STATUS_COLORS.RECEIVED }]}
            valueFormatter={money}
            yAxisProps={moneyAxis}
            gridAxis="y"
            tickLine="none"
          />
        </Card>
        <Card withBorder radius="md" padding="lg">
          <Text component="h2" fw={600} mb="sm">
            {t('invDividends.payers')}
          </Text>
          <Stack gap="sm">
            {data.receivedByInstrument.map((item) => (
              <div key={item.instrumentId} data-testid="payer">
                <Group justify="space-between" mb={4}>
                  <Text
                    size="sm"
                    fw={600}
                    ff={names.has(item.instrumentId) ? fonts.get(item.instrumentId) : 'monospace'}
                  >
                    {names.get(item.instrumentId) ?? item.symbol}
                  </Text>
                  <Text size="sm" className="num">
                    {money(item.amount)}
                  </Text>
                </Group>
                <ShareBar share={maxPayer ? item.amount / maxPayer : 0} color="var(--ww-income)" />
              </div>
            ))}
          </Stack>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}
