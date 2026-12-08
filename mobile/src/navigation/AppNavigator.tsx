import { Stack } from 'expo-router';
import { useAuth } from '@/shared/context/AuthContext';

export default function AppNavigator() {
  const { user } = useAuth();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="calculo" />
        <Stack.Screen name="calculo/leccion/[id]" />
        <Stack.Screen name="glosario" />
        <Stack.Screen name="pruebas" />
      </Stack.Protected>
    </Stack>
  );
}
