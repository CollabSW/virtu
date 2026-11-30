import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LogoutButton from '../shared/components/LogoutButton';
import TeacherCoursesScreen from '../shared/features/teacher-dashboard/screens/TeacherCoursesScreen';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function TeacherNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={ROUTES.TEACHER_COURSES}
        component={TeacherCoursesScreen}
        options={{ title: 'Panel docente', headerRight: LogoutButton }}
      />
    </Stack.Navigator>
  );
}
