import { act, fireEvent, render, screen } from '@testing-library/react-native';
import AppText from '../AppText';
import Button from '../Button';
import EmptyState from '../EmptyState';
import ErrorState from '../ErrorState';
import LoadingState from '../LoadingState';
import ProgressBar from '../ProgressBar';

test('renders a readable title as a heading', () => {
  render(<AppText variant="title">Biología</AppText>);
  expect(screen.getByRole('header')).toHaveTextContent('Biología');
});

test('disables a busy button and calls the action once when available', () => {
  const onPress = jest.fn();
  const view = render(<Button title="Continuar" onPress={onPress} loading />);
  fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
  expect(onPress).not.toHaveBeenCalled();
  view.rerender(<Button title="Continuar" onPress={onPress} />);
  fireEvent.press(screen.getByText('Continuar'));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('loading shows the delay hint and clears its timer on unmount', () => {
  jest.useFakeTimers();
  try {
    const view = render(<LoadingState slowAfterMs={30} />);
    expect(screen.getByText('Cargando...')).toBeTruthy();
    expect(screen.queryByText(/servidor/)).toBeNull();
    act(() => jest.advanceTimersByTime(30));
    expect(screen.getByText(/servidor/)).toBeTruthy();
    view.unmount();
    expect(jest.getTimerCount()).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});

test('error offers retry', () => {
  const onRetry = jest.fn();
  render(<ErrorState message="Sin conexión" onRetry={onRetry} />);
  fireEvent.press(screen.getByText('Reintentar'));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

test('empty state omits an incomplete action', () => {
  render(<EmptyState title="Aún no hay unidades" actionLabel="Volver" />);
  expect(screen.queryByText('Volver')).toBeNull();
});

test.each([
  [-1, 0],
  [2, 100],
])('clamps progress %s to %s', (value, now) => {
  render(<ProgressBar value={value} />);
  expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ now });
});
