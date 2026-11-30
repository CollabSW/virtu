import ErrorState from '../shared/components/ErrorState';
import LoadingState from '../shared/components/LoadingState';
import Screen from '../shared/components/Screen';
import { useAuth } from '../shared/context/AuthContext';
import { getUserMessage } from '../shared/services/httpError';
import AuthNavigator from './AuthNavigator';
import RoleNavigator from './RoleNavigator';

export default function RootNavigator() {
  const { cargandoSesion, errorSesion, reintentarSesion, estaAutenticado } = useAuth();
  if (cargandoSesion || errorSesion) {
    return (
      <Screen edges={['top', 'left', 'right', 'bottom']}>
        {cargandoSesion ? (
          <LoadingState message="Preparando tu sesión..." />
        ) : (
          <ErrorState
            message={getUserMessage(errorSesion, errorSesion.message)}
            onRetry={reintentarSesion}
          />
        )}
      </Screen>
    );
  }
  return estaAutenticado ? <RoleNavigator /> : <AuthNavigator />;
}
