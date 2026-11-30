import { Text } from 'react-native';
import { colors, typography } from '../../config/theme';

export default function AppText({ variant = 'body', color = 'text', align, style, ...props }) {
  const isHeader = variant === 'display' || variant === 'title';
  const isBold = isHeader || variant === 'subtitle' || variant === 'bodyStrong';
  return (
    <Text
      accessibilityRole={isHeader ? 'header' : undefined}
      style={[
        {
          color: colors[color],
          fontSize: typography[variant] ?? typography.body,
          fontWeight: isBold ? typography.weights.bold : typography.weights.regular,
          textAlign: align,
        },
        style,
      ]}
      {...props}
    />
  );
}
