import HomeStackNavigator from './HomeStackNavigator';
import { BiologiaProgressScreen } from '../modules/biologia';
import { ROUTES } from './routes';

export const STUDENT_TABS = [
  { name: ROUTES.HOME_TAB, title: 'Inicio', icon: 'home-outline', component: HomeStackNavigator },
  {
    name: ROUTES.PROGRESS_TAB,
    title: 'Progreso',
    icon: 'stats-chart-outline',
    component: BiologiaProgressScreen,
  },
];
