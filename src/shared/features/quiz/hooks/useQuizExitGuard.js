import { usePreventRemove } from '@react-navigation/native';
import { Alert } from 'react-native';

export function useQuizExitGuard(active, navigation) {
  usePreventRemove(active, ({ data }) => {
    Alert.alert(
      '¿Abandonar el cuestionario?',
      'Las respuestas ya registradas se conservan. Salir no finaliza el intento ni garantiza una calificación.',
      [
        { text: 'Continuar respondiendo', style: 'cancel' },
        {
          text: 'Abandonar',
          style: 'destructive',
          onPress: () => navigation.dispatch(data.action),
        },
      ],
    );
  });
}
