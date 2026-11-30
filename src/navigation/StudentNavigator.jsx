import { createNativeStackNavigator } from '@react-navigation/native-stack';
import QuizScreen from '../shared/features/quiz/screens/QuizScreen';
import StudentTabsNavigator from './StudentTabsNavigator';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function StudentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.STUDENT_TABS} component={StudentTabsNavigator} />
      <Stack.Screen name={ROUTES.QUIZ} component={QuizScreen} />
    </Stack.Navigator>
  );
}
