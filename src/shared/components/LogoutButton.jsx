import { Alert, StyleSheet } from 'react-native';
import { spacing } from '../../config/theme';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

export default function LogoutButton() {
  const { logout } = useAuth();

  function confirm() {
    Alert.alert('Cerrar sesión', '¿Quieres cerrar tu sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: () => {
          logout().catch((error) => Alert.alert('Cerrar sesión', error.message));
        },
      },
    ]);
  }

  return (
    <Button
      title="Salir"
      variant="ghost"
      accessibilityLabel="Cerrar sesión"
      onPress={confirm}
      style={styles.button}
    />
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
});
