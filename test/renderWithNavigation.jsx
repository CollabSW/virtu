import { NavigationContainer } from '@react-navigation/native';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { navigationTheme } from '../src/navigation/navigationTheme';

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 780 },
  insets: { top: 0, bottom: 0, left: 0, right: 0 },
};

export function renderWithNavigation(element) {
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <NavigationContainer theme={navigationTheme}>{element}</NavigationContainer>
    </SafeAreaProvider>,
  );
}
