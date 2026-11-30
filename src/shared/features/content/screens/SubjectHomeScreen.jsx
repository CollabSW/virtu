import { RefreshControl } from 'react-native';
import { colors } from '../../../../config/theme';
import { ROUTES } from '../../../../navigation/routes';
import AppText from '../../../components/AppText';
import Card from '../../../components/Card';
import Screen from '../../../components/Screen';
import UserInfoCard from '../../../components/UserInfoCard';
import { useAuth } from '../../../context/AuthContext';
import ContentState from '../components/ContentState';
import UnitCard from '../components/UnitCard';
import { useRefreshOnFocus } from '../hooks/useRefreshOnFocus';
import { useSubjectContent } from '../hooks/useSubjectContent';

export default function SubjectHomeScreen({ navigation }) {
  const { usuario } = useAuth();
  const resource = useSubjectContent();
  useRefreshOnFocus(resource.refresh);
  const subject = resource.data;
  const units = subject?.units ?? [];

  return (
    <Screen
      scroll
      edges={['left', 'right']}
      refreshControl={
        <RefreshControl
          refreshing={resource.isRefreshing}
          onRefresh={resource.refresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <UserInfoCard usuario={usuario} />
      <ContentState
        resource={resource}
        loadingMessage="Cargando unidades..."
        empty={!units.length}
        emptyTitle="Aún no hay unidades disponibles"
        emptyMessage="Vuelve más tarde."
      >
        <Card variant="tinted">
          <AppText variant="title">{subject?.name}</AppText>
          {Boolean(subject?.summary) && <AppText>{subject.summary}</AppText>}
        </Card>
        <AppText variant="title">Unidades</AppText>
        {units.map((unit, index) => (
          <UnitCard
            key={unit.id}
            unit={unit}
            number={index + 1}
            onPress={() => navigation.navigate(ROUTES.UNIT_DETAIL, { unitId: unit.id })}
          />
        ))}
      </ContentState>
    </Screen>
  );
}
