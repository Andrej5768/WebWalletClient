import { Drawer, Stack, Text } from '@mantine/core';
import type { ReactNode } from 'react';
import { FormLoading, type LoadedQuery } from './feedback';

interface Props {
  title: string;
  subtitle?: string;
  size?: number;
  onClose(): void;
  /** The lists the form needs; while any is missing the panel shows the outline of a form, or why it failed with a retry. */
  queries: LoadedQuery[];
  /** The form, or a falsy value until its lists are loaded. */
  children: ReactNode;
}

/** The side panel of a form: the title, and the form once the lists it needs have loaded. */
export function FormDrawer({ title, subtitle, size = 560, onClose, queries, children }: Props) {
  return (
    <Drawer
      opened
      onClose={onClose}
      position="right"
      size={size}
      title={
        <Stack gap={0}>
          <Text fw={600}>{title}</Text>
          {subtitle && (
            <Text size="xs" c="dimmed">
              {subtitle}
            </Text>
          )}
        </Stack>
      }
    >
      {children || <FormLoading queries={queries} />}
    </Drawer>
  );
}
