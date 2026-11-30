import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../shared/features/auth/screens/LoginScreen';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
    </Stack.Navigator>
  );
}
