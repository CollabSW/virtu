import { useLayoutEffect } from 'react';
import { ROUTES } from '../../../../navigation/routes';
import AppText from '../../../components/AppText';
import EmptyState from '../../../components/EmptyState';
import Screen from '../../../components/Screen';
import ContentState from '../components/ContentState';
import LessonListItem from '../components/LessonListItem';
import { useRefreshOnFocus } from '../hooks/useRefreshOnFocus';
import { useSubjectContent } from '../hooks/useSubjectContent';

export default function UnitDetailScreen({ navigation, route }) {
  const { unitId } = route.params;
  const resource = useSubjectContent();
  useRefreshOnFocus(resource.refresh);
  const unitIndex = resource.data?.units.findIndex((unit) => unit.id === unitId) ?? -1;
  const unit = resource.data?.units[unitIndex];
  const title = unit ? `Unidad ${unitIndex + 1}` : 'Unidad';

  useLayoutEffect(() => {
    navigation.setOptions({ title });
  }, [navigation, title]);

  return (
    <Screen scroll edges={['left', 'right']}>
      <ContentState
        resource={resource}
        loadingMessage="Cargando lecciones..."
        empty={!unit}
        emptyTitle="No encontramos esta unidad"
      >
        {unit && (
          <>
            <AppText variant="title">{unit.title}</AppText>
            {Boolean(unit.description) && <AppText>{unit.description}</AppText>}
            {!unit.lessons.length && <EmptyState title="Aún no hay lecciones disponibles" />}
            {unit.lessons.map((lesson, index) => (
              <LessonListItem
                key={lesson.id}
                lesson={lesson}
                number={index + 1}
                onPress={() => navigation.navigate(ROUTES.LESSON, { lessonId: lesson.id })}
              />
            ))}
          </>
        )}
      </ContentState>
    </Screen>
  );
}
