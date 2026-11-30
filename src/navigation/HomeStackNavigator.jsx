import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { APP_SUBJECT } from '../config/subject';
import LogoutButton from '../shared/components/LogoutButton';
import SubjectHomeScreen from '../shared/features/content/screens/SubjectHomeScreen';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function HomeStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={ROUTES.SUBJECT_HOME}
        component={SubjectHomeScreen}
        options={{ title: APP_SUBJECT.name, headerRight: LogoutButton }}
      />
    </Stack.Navigator>
  );
}
