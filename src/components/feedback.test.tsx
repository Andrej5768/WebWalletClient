import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/render';
import { FormLoading } from './feedback';

const loading = { isError: false, error: null, refetch: vi.fn() };

it('shows the outline of a form while its lists are loading', () => {
  renderWithProviders(<FormLoading queries={[loading]} />);

  expect(screen.getByTestId('form-skeleton')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('shows why a list failed and retries only the failed ones', async () => {
  const failed = { isError: true, error: new Error('offline'), refetch: vi.fn() };
  renderWithProviders(<FormLoading queries={[loading, failed]} />);

  expect(await screen.findByRole('alert')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button'));

  expect(failed.refetch).toHaveBeenCalledTimes(1);
  expect(loading.refetch).not.toHaveBeenCalled();
});
