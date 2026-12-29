import { Card, Text, Tooltip } from '@mantine/core';
import type { ReactNode } from 'react';
import { formatMoney } from '../lib/money';
import { useCountUp } from '../lib/motion';
import classes from './Figure.module.css';

/** A number on its way to its value; a screen reader gets the value itself, not the frames. */
export function Counted({ value, format }: { value: number; format: (value: number) => string }) {
  const shown = useCountUp(value);
  if (shown === value) return format(value);
  return (
    <>
      <span aria-hidden>{format(shown)}</span>
      <span className={classes.spoken}>{format(value)}</span>
    </>
  );
}

/**
 * The key number of a card, on one line: the size follows the length of `text`, the final value, so a long amount
 * gets smaller instead of breaking. `children` replace what is drawn (a number on its way to the value).
 */
export function FigureValue({
  text,
  className,
  children,
}: {
  text: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={classes.measure}>
      <Text
        className={`num ${classes.value} ${className ?? ''}`}
        fw={600}
        mt={4}
        style={{ '--figure-chars': Math.max(1, text.length) }}
      >
        {children ?? text}
      </Text>
    </div>
  );
}

/** A labelled key number on a card. */
export function Figure({
  label,
  value,
  amount,
  currency,
  count,
  format,
  note,
  className,
}: {
  label: string;
  /** The number as text. With `amount` it is not needed: the figure formats the amount itself. */
  value?: string;
  /** A money amount that counts up or down to its value when it appears or changes. */
  amount?: number;
  currency?: string;
  /** Any other number that counts to its value, written by `format`. */
  count?: number;
  format?: (value: number) => string;
  note?: string;
  className?: string;
}) {
  const counted =
    count !== undefined && format
      ? { value: count, format }
      : amount !== undefined && currency
        ? { value: amount, format: (shown: number) => formatMoney(shown, currency) }
        : null;
  const written = counted ? counted.format(counted.value) : (value ?? '');
  return (
    <Card withBorder radius="md" padding="md">
      <Text size="xs" c="dimmed" fw={500}>
        {label}
      </Text>
      <FigureValue text={written} className={className}>
        {counted ? <Counted value={counted.value} format={counted.format} /> : value}
      </FigureValue>
      {note && (
        <Text size="xs" c="dimmed" mt={2}>
          {note}
        </Text>
      )}
    </Card>
  );
}

/**
 * Thin horizontal bar for a share 0..1, optionally with a marker (e.g. today in the month, the expected pace) and
 * ticks with labels under the bar (e.g. milestones). The bar is decoration: the numbers are written next to it.
 */
export function ShareBar({
  share,
  color,
  marker,
  markerTitle,
  ticks,
  height = 6,
}: {
  share: number;
  color?: string;
  /** Position 0..1 of a vertical mark across the bar; null or undefined for none. */
  marker?: number | null;
  /** Shown when the pointer is on the marker. */
  markerTitle?: string;
  ticks?: { position: number; label: string }[];
  height?: number;
}) {
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  return (
    <div
      className={`${classes.bar} ${ticks?.length ? classes.withTicks : ''}`}
      style={{ height, borderRadius: height / 2 }}
      aria-hidden
    >
      <span
        className={classes.fill}
        style={{
          width: `${clamp(share) * 100}%`,
          background: color ?? 'var(--mantine-primary-color-filled)',
        }}
      />
      {marker != null &&
        (markerTitle ? (
          <Tooltip label={markerTitle} withArrow>
            <i className={classes.marker} style={{ left: `${clamp(marker) * 100}%` }} />
          </Tooltip>
        ) : (
          <i className={classes.marker} style={{ left: `${clamp(marker) * 100}%` }} />
        ))}
      {ticks?.map((tick) => (
        <i key={tick.label} className={classes.tick} style={{ left: `${clamp(tick.position) * 100}%` }}>
          <b>{tick.label}</b>
        </i>
      ))}
    </div>
  );
}
