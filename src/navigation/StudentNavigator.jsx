import { createNativeStackNavigator } from '@react-navigation/native-stack';
import QuizScreen from '../shared/features/quiz/screens/QuizScreen';
import AttemptHistoryScreen from '../shared/features/quiz/screens/AttemptHistoryScreen';
import { AttemptResultsProvider } from '../shared/features/quiz/context/AttemptResultsContext';
import StudentTabsNavigator from './StudentTabsNavigator';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export default function StudentNavigator() {
  return (
    <AttemptResultsProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name={ROUTES.STUDENT_TABS} component={StudentTabsNavigator} />
        <Stack.Screen name={ROUTES.QUIZ} component={QuizScreen} />
        <Stack.Screen name={ROUTES.ATTEMPT_HISTORY} component={AttemptHistoryScreen} />
      </Stack.Navigator>
    </AttemptResultsProvider>
  );
}
