import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { biologyFixtureEnabled } from '../../../../config/fixtureMode';
import { colors, layout, radius, spacing, typography } from '../../../../config/theme';
import AppText from '../../../components/AppText';
import Button from '../../../components/Button';
import Card from '../../../components/Card';
import Screen from '../../../components/Screen';
import { useAuth } from '../../../context/AuthContext';
import { getUserMessage } from '../../../services/httpError';

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inFlight = useRef(false);
  const passwordInput = useRef(null);

  const usernameError = submitted && !username.trim();
  const passwordError = submitted && !password;

  async function submit() {
    if (inFlight.current) return;
    setSubmitted(true);
    setError(null);
    if (!username.trim() || !password) return;
    inFlight.current = true;
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (failure) {
      setError(getUserMessage(failure, failure.message));
      setSubmitted(false);
      setPassword('');
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll edges={['top', 'left', 'right', 'bottom']} contentStyle={styles.content}>
        <View style={styles.intro}>
          <AppText variant="display">Bienvenido a Virtu</AppText>
          <AppText color="textSecondary">
            {biologyFixtureEnabled
              ? 'Datos de prueba de Biología. Usa demo como usuario y contraseña.'
              : 'Tu espacio para aprender'}
          </AppText>
        </View>
        <Card variant="highlight">
          <AppText variant="subtitle">Aprende a tu ritmo</AppText>
          <AppText>Biología para secundaria, paso a paso.</AppText>
        </Card>
        <Card style={styles.form}>
          <View style={styles.field}>
            <AppText variant="bodyStrong">Usuario</AppText>
            <TextInput
              accessibilityLabel="Usuario"
              placeholder="Ingresa tu usuario"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              editable={!loading}
              value={username}
              onChangeText={setUsername}
              returnKeyType="next"
              onSubmitEditing={() => passwordInput.current?.focus()}
              style={[styles.input, usernameError && styles.invalid]}
            />
            {usernameError && <AppText color="error">Ingresa tu usuario.</AppText>}
          </View>
          <View style={styles.field}>
            <AppText variant="bodyStrong">Contraseña</AppText>
            <View style={styles.passwordRow}>
              <TextInput
                ref={passwordInput}
                accessibilityLabel="Contraseña"
                placeholder="Ingresa tu contraseña"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="current-password"
                editable={!loading}
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={submit}
                returnKeyType="go"
                style={[styles.input, styles.password, passwordError && styles.invalid]}
              />
              <Button
                title={showPassword ? 'Ocultar' : 'Mostrar'}
                variant="ghost"
                style={styles.toggle}
                accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onPress={() => setShowPassword((visible) => !visible)}
              />
            </View>
            {passwordError && <AppText color="error">Ingresa tu contraseña.</AppText>}
          </View>
          {error && (
            <AppText color="error" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          )}
          <Button title="Iniciar sesión" loading={loading} onPress={submit} />
        </Card>
        <AppText align="center" color="textSecondary">
          Acceso para estudiantes y docentes
        </AppText>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboard: { flex: 1, backgroundColor: colors.background },
  content: { justifyContent: 'center', paddingVertical: spacing.lg },
  intro: { gap: spacing.sm },
  form: { gap: spacing.md },
  field: { gap: spacing.sm },
  input: {
    minHeight: layout.minTouchSize,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: typography.body,
    color: colors.text,
  },
  invalid: { borderColor: colors.error },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  password: { flex: 1, minWidth: 0 },
  toggle: { paddingHorizontal: spacing.sm },
});
