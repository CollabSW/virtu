import { APP_SUBJECT } from '../../../../config/subject';
import AppText from '../../../components/AppText';
import Card from '../../../components/Card';
import Screen from '../../../components/Screen';
import UserInfoCard from '../../../components/UserInfoCard';
import { useAuth } from '../../../context/AuthContext';

export default function SubjectHomeScreen() {
  const { usuario } = useAuth();
  return (
    <Screen scroll edges={['left', 'right']}>
      <UserInfoCard usuario={usuario} />
      <Card variant="tinted">
        <AppText variant="title">{APP_SUBJECT.name}</AppText>
      </Card>
    </Screen>
  );
}
