// Change the four brand colors here; screens use the semantic tokens below.
export const palette = Object.freeze({
  cream: '#F6F6C9',
  sage: '#BAD1C2',
  teal: '#4FA095',
  navy: '#153462',
  navyDark: '#0E2446',
  mint: '#E6EFE9',
  white: '#FFFFFF',
  slate: '#3C4B63',
  red: '#B42318',
  redLight: '#FDECEA',
  green: '#1E6B45',
  greenLight: '#DDEFE3',
  grayLight: '#E1E6E2',
  gray: '#4B5563',
});
export const colors = {
  background: palette.cream,
  surface: palette.white,
  surfaceTinted: palette.mint,
  surfaceAlt: palette.sage,
  primary: palette.navy,
  primaryPressed: palette.navyDark,
  onPrimary: palette.white,
  accent: palette.teal, // Decorative accent only.
  text: palette.navy,
  textSecondary: palette.slate,
  border: palette.sage,
  inputBorder: palette.teal,
  disabledBackground: palette.grayLight,
  disabledText: palette.gray,
  success: palette.green,
  successBackground: palette.greenLight,
  error: palette.red,
  errorBackground: palette.redLight,
  tabInactive: palette.slate,
};
export const typography = {
  display: 32,
  tabLabel: 14,
  title: 24,
  subtitle: 20,
  body: 16,
  button: 16,
  caption: 16,
  weights: {
    regular: '400',
    medium: '500',
    bold: '700',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const layout = Object.freeze({ minTouchSize: 48, maxContentWidth: 640 });
