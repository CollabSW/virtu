import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors, typography } from '../config/theme';
import { STUDENT_TABS } from './studentTabs';

const Tabs = createBottomTabNavigator();

export default function StudentTabsNavigator() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: { backgroundColor: colors.surface },
        tabBarLabelStyle: { fontSize: typography.tabLabel },
      }}
    >
      {STUDENT_TABS.map(({ name, title, component, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          component={component}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ color, size }) => <Ionicons name={icon} size={size} color={color} />,
          }}
        />
      ))}
    </Tabs.Navigator>
  );
}
