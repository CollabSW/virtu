jest.mock('react-native-webview', () => ({
  WebView: jest.fn(({ testID }) => {
    const { View } = require('react-native');
    return <View testID={testID} />;
  }),
}));

// react-native-svg depende de un módulo nativo: en Jest se reemplaza por View/Text
// que conservan testID y accessibilityLabel para poder consultar el árbol renderizado.
jest.mock('react-native-svg', () => {
  const { View, Text } = require('react-native');

  const Svg = ({ testID, accessibilityLabel, children }) => (
    <View testID={testID} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
  const Shape = ({ testID, accessibilityLabel, children }) => (
    <View testID={testID} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
  const SvgText = ({ testID, accessibilityLabel, children }) => (
    <Text testID={testID} accessibilityLabel={accessibilityLabel}>
      {children}
    </Text>
  );

  return {
    __esModule: true,
    default: Svg,
    Svg,
    Path: Shape,
    Line: Shape,
    Circle: Shape,
    Text: SvgText,
  };
});
