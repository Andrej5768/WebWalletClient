import { Group, SimpleGrid, Skeleton, Stack } from '@mantine/core';

/**
 * The outline of a section while its code is loading: the title and the line under it where every page has them,
 * then a row of figures and the main block, so the page does not jump when it arrives.
 */
export function PageSkeleton() {
  return (
    <Stack gap="lg" maw={1200} aria-busy data-testid="page-skeleton">
      <Stack gap={4}>
        <Skeleton height={32} width={220} radius="sm" />
        <Skeleton height={20} width={160} radius="sm" mt={4} />
      </Stack>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="sm">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} height={84} radius="md" />
        ))}
      </SimpleGrid>
      <Skeleton height={320} radius="md" />
    </Stack>
  );
}

/** The outline of a form in a side panel while the lists it needs are loading: fields with labels and the buttons. */
export function FormSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <Stack gap="md" aria-busy data-testid="form-skeleton">
      {Array.from({ length: fields }, (_, index) => (
        <Stack key={index} gap={6}>
          <Skeleton height={14} width={index % 2 ? 140 : 96} radius="sm" />
          <Skeleton height={36} radius="sm" />
        </Stack>
      ))}
      <Group justify="flex-end" gap="xs" pt="xs">
        <Skeleton height={36} width={96} radius="sm" />
        <Skeleton height={36} width={112} radius="sm" />
      </Group>
    </Stack>
  );
}
