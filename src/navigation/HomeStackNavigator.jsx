import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { APP_SUBJECT } from '../config/subject';
import LogoutButton from '../shared/components/LogoutButton';
import LessonScreen from '../shared/features/content/screens/LessonScreen';
import UnitDetailScreen from '../shared/features/content/screens/UnitDetailScreen';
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
      <Stack.Screen
        name={ROUTES.UNIT_DETAIL}
        component={UnitDetailScreen}
        options={{ title: 'Unidad' }}
      />
      <Stack.Screen name={ROUTES.LESSON} component={LessonScreen} options={{ title: 'Lección' }} />
    </Stack.Navigator>
  );
}
