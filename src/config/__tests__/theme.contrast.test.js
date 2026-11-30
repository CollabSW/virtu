import { colors, palette } from '../theme';
import { contrastRatio } from '../../../test/utils/contrast';

test.each([
  ['text', 'background'],
  ['text', 'surface'],
  ['text', 'surfaceTinted'],
  ['text', 'surfaceAlt'],
  ['textSecondary', 'background'],
  ['textSecondary', 'surface'],
  ['onPrimary', 'primary'],
  ['primary', 'background'],
  ['success', 'successBackground'],
  ['error', 'errorBackground'],
  ['error', 'background'],
  ['error', 'surface'],
])('%s on %s meets WCAG AA', (text, background) => {
  expect(contrastRatio(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
  expect(colors[text]).not.toBe(palette.teal);
});
