import { createNativeStackNavigator } from '@react-navigation/native-stack';
import StudentTabsNavigator from './StudentTabsNavigator';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function StudentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Full-screen student flows (e.g. the quiz) are registered here, above the tabs. */}
      <Stack.Screen name={ROUTES.STUDENT_TABS} component={StudentTabsNavigator} />
    </Stack.Navigator>
  );
}
