import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Header } from '@/shared/components/Header';
import { useAuth } from '@/shared/context/AuthContext';
import { registerStudent } from '@/shared/services/authService';
import UnitsScreen from '@/modules/calculo/screens/UnitsScreen';
import CalculusGlossary from '@/modules/calculo/screens/CalculusGlossary';
import TeacherDashboard from '@/shared/features/teacher-dashboard/TeacherDashboard';
import { useCalculusTheme } from '@/modules/calculo/components/calculusTheme.js';

export default function AuthNavigator() {
  const { user, restoring, restoreError, restore, logout } = useAuth();
  const theme = useTheme();
  const design = useCalculusTheme();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showRegistration, setShowRegistration] = useState(false);
  const [registeredUsername, setRegisteredUsername] = useState('');
  const authFlowVisible = !user && !restoring && !restoreError;
  const loginVisible = authFlowVisible && !showRegistration;

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await logout();
    } catch {
      setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView
      style={[styles.page, { backgroundColor: authFlowVisible ? design.background : theme.background }]}
      edges={['top', 'left', 'right']}>
      {showRegistration && authFlowVisible && (
        <RegisterHeader onBack={() => setShowRegistration(false)} />
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          loginVisible && styles.loginContent,
          showRegistration && authFlowVisible && styles.registerContent,
        ]}>
        {loginVisible ? (
          <View accessibilityLabel="Virtu Cálculo" style={[styles.loginBrand, { borderColor: design.border }]}>
            <View style={[styles.brandMark, { backgroundColor: design.button }]}>
              <ThemedText style={styles.brandLetter}>V</ThemedText>
            </View>
            <ThemedText style={{ color: design.text, fontFamily: design.bold, fontSize: 20 }}>Virtu</ThemedText>
            <ThemedText style={{ color: design.muted, fontFamily: design.regular, fontSize: 18 }}>· Cálculo</ThemedText>
          </View>
        ) : showRegistration && authFlowVisible ? null : (
          <ThemedText
            accessibilityRole="header"
            style={[styles.brand, { color: theme.success, borderColor: theme.backgroundSelected }]}>
            Virtu Cálculo
          </ThemedText>
        )}
        {restoring ? (
          <ActivityIndicator accessibilityLabel="Verificando sesión" />
        ) : restoreError ? (
          <>
            <ThemedText accessibilityRole="alert">{restoreError}</ThemedText>
            <Button title="Reintentar" onPress={restore} />
          </>
        ) : user ? (
          <>
            {user.rol === 'ESTUDIANTE' ? (
              <StudentHome name={user.nombreCompleto} onLogout={signOut} logoutBusy={busy} />
            ) : (
              <TeacherDashboard name={user.nombreCompleto} onLogout={signOut} logoutBusy={busy} />
            )}
            {!!error && <ThemedText accessibilityRole="alert">{error}</ThemedText>}
          </>
        ) : showRegistration ? (
          <RegisterForm
            onCancel={() => setShowRegistration(false)}
            onRegistered={(username) => {
              setRegisteredUsername(username);
              setShowRegistration(false);
            }}
          />
        ) : (
          <LoginForm
            registeredUsername={registeredUsername}
            onRegister={() => {
              setRegisteredUsername('');
              setShowRegistration(true);
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RegisterHeader({ onBack }: { onBack: () => void }) {
  const design = useCalculusTheme();
  return (
    <View style={[styles.registerHeader, { backgroundColor: design.background, borderColor: design.border }]}>
      <View style={styles.registerHeaderInner}>
        <View style={styles.registerBrandGroup}>
          <View style={[styles.registerBrandMark, { backgroundColor: design.institutional }]}>
            <ThemedText style={[styles.brandLetter, { fontFamily: design.bold }]}>V</ThemedText>
          </View>
          <ThemedText style={{ color: design.text, fontFamily: design.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.5 }}>
            Virtu
          </ThemedText>
          <ThemedText style={{ color: design.muted, fontFamily: design.regular, fontSize: 16, lineHeight: 22, marginLeft: 4 }}>
            · Cálculo
          </ThemedText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={onBack}
          style={({ pressed }) => [styles.registerBackButton, { opacity: pressed ? 0.6 : 1 }]}>
          <Image
            source={require('../../assets/figma/matias/register-back.svg')}
            style={{ width: 14.667, height: 14.667 }}
            contentFit="contain"
            accessible={false}
          />
        </Pressable>
      </View>
    </View>
  );
}

function StudentHome({ name, onLogout, logoutBusy }: {
  name: string;
  onLogout: () => void;
  logoutBusy: boolean;
}) {
  const [glossary, setGlossary] = useState(false);
  const [progress, setProgress] = useState(false);
  if (glossary) return <CalculusGlossary close={() => setGlossary(false)} />;
  if (progress) return <UnitsScreen progressOnly onClose={() => setProgress(false)} />;
  return (
    <>
      <Header title="Inicio de Cálculo" subtitle={`Hola, ${name}`} />
      <Button title="Glosario de Cálculo" onPress={() => setGlossary(true)} />
      <Button title="Mi progreso" onPress={() => setProgress(true)} />
      <UnitsScreen onLogout={onLogout} logoutBusy={logoutBusy} />
    </>
  );
}

function LoginForm({ registeredUsername, onRegister }: { registeredUsername: string; onRegister: () => void }) {
  const { login, notice } = useAuth();
  const design = useCalculusTheme();
  const [username, setUsername] = useState(registeredUsername);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const disabled = busy || !username.trim() || !password;

  async function submit() {
    if (disabled) return;
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
    } catch (failure) {
      setError(
        failure instanceof Error && 'status' in failure && failure.status === 401
          ? 'Usuario o contraseña incorrectos.'
          : failure instanceof Error
            ? failure.message
            : 'No se pudo iniciar sesión.',
      );
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = [
    styles.loginInput,
    {
      color: design.text,
      backgroundColor: design.surface,
      fontFamily: design.regular,
      borderColor: design.border,
    },
  ];
  return (
    <View style={styles.loginForm}>
      <View style={styles.welcome}>
        <ThemedText accessibilityRole="header" style={[styles.loginTitle, { color: design.text, fontFamily: design.bold }]}>
          Bienvenido a Virtu
        </ThemedText>
        <ThemedText style={{ color: design.muted, fontFamily: design.regular }}>Tu espacio para aprender.</ThemedText>
      </View>
      <Card style={[styles.loginCallout, { backgroundColor: design.button }]}>
        <View style={styles.calloutHeading}>
          <Image
            source={require('../../assets/figma/matias/learn.svg')}
            style={{ width: 18.333, height: 15 }}
            contentFit="contain"
            accessible={false}
          />
          <ThemedText style={{ color: design.onButton, fontFamily: design.semibold, fontSize: 18 }}>
            Aprende a tu ritmo
          </ThemedText>
        </View>
        <ThemedText style={{ color: design.onButton, fontFamily: design.regular, marginLeft: 26 }}>
          Estudia Cálculo y consulta tu progreso.
        </ThemedText>
      </Card>
      {!!registeredUsername && <ThemedText accessibilityLiveRegion="polite">Cuenta creada. Ya puedes iniciar sesión.</ThemedText>}
      {!!notice && <ThemedText accessibilityRole="alert">{notice}</ThemedText>}
      <View style={styles.loginField}>
        <ThemedText style={{ color: design.text, fontFamily: design.semibold }}>Usuario</ThemedText>
        <TextInput
          accessibilityLabel="Usuario"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          editable={!busy}
          style={inputStyle}
          placeholder="matricula@virtu.edu"
          placeholderTextColor={design.placeholder}
        />
      </View>
      <View style={styles.loginField}>
        <ThemedText style={{ color: design.text, fontFamily: design.semibold }}>Contraseña</ThemedText>
        <View style={styles.passwordField}>
          <TextInput
            accessibilityLabel="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete="current-password"
            editable={!busy}
            style={[inputStyle, { paddingRight: 56 }]}
            onSubmitEditing={submit}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityState={{ checked: showPassword, disabled: busy }}
            disabled={busy}
            onPress={() => setShowPassword((value) => !value)}
            style={({ pressed }) => [styles.passwordToggle, { opacity: pressed ? 0.6 : 1 }]}>
            <Image
              source={require('../../assets/figma/matias/eye.svg')}
              style={{ width: 18.333, height: 12.5 }}
              contentFit="contain"
              accessible={false}
            />
          </Pressable>
        </View>
      </View>
      {!!error && <ThemedText accessibilityRole="alert">{error}</ThemedText>}
      <Button
        title={busy ? 'Iniciando sesión…' : 'Iniciar sesión'}
        disabled={disabled}
        onPress={submit}
        style={[styles.loginButton, { backgroundColor: design.button }]}
        textStyle={{ color: design.onButton, fontFamily: design.semibold }}
        icon={
          busy ? (
            <ActivityIndicator color={design.onButton} />
          ) : (
            <Image
              source={require('../../assets/figma/matias/login-arrow.svg')}
              style={{ width: 12, height: 12 }}
              contentFit="contain"
              accessible={false}
            />
          )
        }
      />
      <Button
        title="Crear cuenta"
        disabled={busy}
        onPress={onRegister}
        style={[styles.loginButton, { backgroundColor: design.subtle, marginTop: -8 }]}
        textStyle={{ color: design.text, fontFamily: design.semibold }}
      />
      <View style={styles.loginFooter}>
        <Image
          source={require('../../assets/figma/matias/book.svg')}
          style={{ width: 14.667, height: 10.667 }}
          contentFit="contain"
          accessible={false}
        />
        <ThemedText style={{ color: design.muted, fontFamily: design.regular, flexShrink: 1 }}>
          Plataforma Académica Virtu
        </ThemedText>
      </View>
    </View>
  );
}

type RegisterFieldKey = 'nombreCompleto' | 'username' | 'password' | 'colegioId' | 'cursoId';

type RegisterFieldConfig = {
  key: RegisterFieldKey;
  label: string;
  placeholder: string;
  autoComplete: 'name' | 'username' | 'new-password' | 'off';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  keyboardType?: 'default' | 'number-pad';
  isPassword?: boolean;
};

function RegisterForm({ onCancel, onRegistered }: { onCancel: () => void; onRegistered: (username: string) => void }) {
  const design = useCalculusTheme();
  const [form, setForm] = useState({ nombreCompleto: '', username: '', password: '', colegioId: '', cursoId: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const submitting = useRef(false);

  const inputStyle = [
    styles.registerInput,
    {
      color: design.text,
      backgroundColor: design.surface,
      borderColor: design.border,
      fontFamily: design.regular,
    },
  ];

  async function submit() {
    if (submitting.current) return;
    const { password } = form;
    const username = form.username.trim();
    const nombreCompleto = form.nombreCompleto.trim();
    const colegioId = form.colegioId.trim();
    const cursoId = form.cursoId.trim();
    if (!username || !nombreCompleto || !password) {
      setError('Completa tu nombre, usuario y contraseña.');
      return;
    }
    if (!/^[1-9]\d*$/.test(cursoId) || !Number.isSafeInteger(Number(cursoId))) {
      setError('Verifica tu código de ID');
      return;
    }
    if (!/^[1-9]\d*$/.test(colegioId) || !Number.isSafeInteger(Number(colegioId))) {
      setError('Ingresa un ID de colegio y de curso válido.');
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await registerStudent({
        nombreCompleto,
        username,
        password,
        colegioId: Number(colegioId),
        cursoId: Number(cursoId),
      });
    } catch (failure) {
      setError(registrationErrorMessage(failure));
      submitting.current = false;
      setBusy(false);
      return;
    }
    onRegistered(username);
  }

  const personalFields: RegisterFieldConfig[] = [
    { key: 'nombreCompleto', label: 'Nombre completo', autoComplete: 'name', placeholder: 'Ej. Sofía Morales Ruiz' },
    {
      key: 'username',
      label: 'Usuario',
      autoComplete: 'username',
      autoCapitalize: 'none',
      autoCorrect: false,
      placeholder: 'usuario.virtu',
    },
    {
      key: 'password',
      label: 'Contraseña',
      autoComplete: 'new-password',
      placeholder: '••••••••••••',
      isPassword: true,
    },
  ];

  const institutionalFields: RegisterFieldConfig[] = [
    {
      key: 'colegioId',
      label: 'ID de colegio',
      autoComplete: 'off',
      keyboardType: 'number-pad',
      placeholder: 'ID numérico',
    },
    {
      key: 'cursoId',
      label: 'ID de curso',
      autoComplete: 'off',
      keyboardType: 'number-pad',
      placeholder: 'ID numérico',
    },
  ];

  function renderField({ key, label, placeholder, autoComplete, autoCapitalize, autoCorrect, keyboardType, isPassword }: RegisterFieldConfig) {
    return (
      <View key={key} style={styles.registerField}>
        <ThemedText style={{ color: design.text, fontFamily: design.semibold, lineHeight: 22 }}>{label}</ThemedText>
        {isPassword ? (
          <View style={styles.passwordField}>
            <TextInput
              accessibilityLabel={label}
              value={form[key]}
              onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
              placeholder={placeholder}
              placeholderTextColor={design.placeholder}
              autoComplete={autoComplete}
              secureTextEntry={!showPassword}
              editable={!busy}
              style={[inputStyle, { paddingRight: 48 }]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              accessibilityState={{ checked: showPassword, disabled: busy }}
              disabled={busy}
              onPress={() => setShowPassword((value) => !value)}
              style={({ pressed }) => [styles.passwordToggle, { opacity: pressed ? 0.6 : 1 }]}>
              <Image
                source={require('../../assets/figma/matias/eye.svg')}
                style={{ width: 18.333, height: 12.5 }}
                contentFit="contain"
                accessible={false}
              />
            </Pressable>
          </View>
        ) : (
          <TextInput
            accessibilityLabel={label}
            value={form[key]}
            onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
            placeholder={placeholder}
            placeholderTextColor={design.placeholder}
            autoComplete={autoComplete}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            keyboardType={keyboardType}
            editable={!busy}
            style={inputStyle}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.registerScreen}>
      <View style={styles.registerHeading}>
        <ThemedText
          accessibilityRole="header"
          style={[styles.registerTitle, { color: design.text, fontFamily: design.bold }]}>
          Crear cuenta de estudiante
        </ThemedText>
        <ThemedText style={{ color: design.muted, fontFamily: design.regular, lineHeight: 22 }}>
          Pide a tu colegio los ID numéricos de colegio y curso.
        </ThemedText>
      </View>

      <View style={styles.registerForm}>
        {personalFields.map(renderField)}

        <View style={styles.registerInstitutionalGroup}>
          {institutionalFields.map(renderField)}
        </View>

        {!!error && (
          <ThemedText accessibilityRole="alert" style={{ color: design.error, fontFamily: design.semibold }}>
            {error}
          </ThemedText>
        )}

        <View style={styles.registerActions}>
          <Button
            title={busy ? 'Creando cuenta…' : 'Registrarme'}
            disabled={busy}
            onPress={submit}
            style={[styles.registerButton, { backgroundColor: design.institutional }]}
            textStyle={[styles.registerButtonText, { color: design.onButton, fontFamily: design.semibold }]}
          />
          <Button
            title="Volver a iniciar sesión"
            disabled={busy}
            onPress={onCancel}
            style={[styles.registerButton, styles.registerSecondaryButton, { backgroundColor: design.surface, borderColor: design.border }]}
            textStyle={[styles.registerButtonText, { color: design.text, fontFamily: design.semibold }]}
          />
        </View>
      </View>
    </View>
  );
}

function registrationErrorMessage(failure: unknown) {
  const status = typeof failure === 'object' && failure !== null && 'status' in failure
    && typeof failure.status === 'number'
    ? failure.status
    : undefined;
  const message = failure instanceof Error ? failure.message : '';

  if ([400, 404, 422].includes(status ?? 0)
    || /curso.*(no encontrado|no existe|inexistente)|c[oó]digo.*(inv[aá]lido|incorrecto|no existe)|course.*(not found|does not exist)|invalid course/i.test(message)) {
    return 'Verifica tu código de ID';
  }
  if (status !== undefined && status >= 500) {
    return 'El servicio está fallando temporalmente. Inténtalo de nuevo más tarde.';
  }
  if (status === undefined && /conectar|network|failed to fetch|abort|timeout/i.test(message)) {
    return 'No pudimos conectarnos al servidor. Revisa tu conexión a internet e intenta nuevamente.';
  }
  return message || 'No se pudo crear la cuenta.';
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: 20, paddingBottom: 110, gap: 16, width: '100%', maxWidth: 620, alignSelf: 'center' },
  brand: { fontSize: 22, fontWeight: '700', paddingBottom: 12, borderBottomWidth: 1 },
  loginContent: { paddingHorizontal: 16, paddingTop: 16, gap: 0 },
  loginBrand: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  brandMark: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  brandLetter: { fontSize: 20, fontWeight: '700', color: '#ffffff' },
  loginForm: { gap: 24, paddingTop: 24 },
  welcome: { gap: 4 },
  loginTitle: { fontSize: 28, lineHeight: 36, letterSpacing: -0.7 },
  loginCallout: { borderRadius: 8, padding: 20, gap: 4 },
  calloutHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  loginField: { gap: 4 },
  loginInput: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 },
  passwordField: { position: 'relative' },
  passwordToggle: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  loginButton: { borderRadius: 8, minHeight: 48, paddingVertical: 12 },
  loginFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 20 },
  registerHeader: {
    height: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  registerHeaderInner: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  registerBrandGroup: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  registerBrandMark: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  registerBackButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  registerContent: { paddingHorizontal: 16, paddingTop: 0, paddingBottom: 32, gap: 0 },
  registerScreen: { width: '100%' },
  registerHeading: { paddingTop: 20, paddingBottom: 16, gap: 4 },
  registerTitle: { fontSize: 24, lineHeight: 32, letterSpacing: -0.6 },
  registerForm: { gap: 16 },
  registerField: { gap: 4 },
  registerInstitutionalGroup: { paddingTop: 4, gap: 16 },
  registerInput: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  registerActions: { paddingTop: 16, gap: 8 },
  registerButton: {
    minHeight: 48,
    borderRadius: 8,
    paddingVertical: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  registerSecondaryButton: { borderWidth: StyleSheet.hairlineWidth },
  registerButtonText: { fontSize: 20, lineHeight: 28 },
});
