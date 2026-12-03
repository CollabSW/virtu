import { useState } from 'react';
import { Platform, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/shared/components/Button';
import GraphFunction from '../components/GraphFunction';
import { useMatiasDesign } from '../components/matiasDesign';
import { graphFunction } from '../services/graphEngine';

const EXAMPLES = ['x^2', 'sin(x)', '1/x'];
const SYNTAX_HELP = 'Operaciones: + − × ÷ ^. Funciones: sin, cos, tan, sqrt, abs, ln, log, exp.';
// El contenedor de la app limita el contenido a 620 con 20 de padding a cada lado.
const CONTENT_MAX_WIDTH = 620;
const CONTENT_PADDING = 40;
// En Android el teclado por defecto es el único que admite el signo menos.
const DOMAIN_KEYBOARD = Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default';

function parseDomain(value) {
  const text = value.trim();
  return text === '' ? Number.NaN : Number(text);
}

export default function GraphScreen({ close }) {
  const design = useMatiasDesign();
  const { width } = useWindowDimensions();
  const [expression, setExpression] = useState('');
  const [min, setMin] = useState('-10');
  const [max, setMax] = useState('10');
  const [result, setResult] = useState(null);

  const graphWidth = Math.max(240, Math.min(width - CONTENT_PADDING, CONTENT_MAX_WIDTH));
  const graphHeight = Math.round(graphWidth * 0.66);
  const errorColor = design.error;

  function plot() {
    const minValue = parseDomain(min);
    const maxValue = parseDomain(max);

    if (!Number.isFinite(minValue) || !Number.isFinite(maxValue)) {
      setResult({
        ok: false,
        error: { code: 'invalid-domain', message: 'Escribe números válidos en el dominio.' },
      });
      return;
    }
    if (minValue >= maxValue) {
      setResult({
        ok: false,
        error: { code: 'invalid-domain', message: 'x mínimo debe ser menor que x máximo.' },
      });
      return;
    }

    setResult(graphFunction(expression, { min: minValue, max: maxValue }));
  }

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <ThemedText
          accessibilityRole="header"
          style={[styles.title, { color: design.text, fontFamily: design.bold }]}>
          Graficadora de funciones
        </ThemedText>
        <ThemedText style={{ color: design.muted, fontFamily: design.regular }}>
          Explora f(x) sin salir de la lección.
        </ThemedText>
      </View>

      <Button title="Volver a la lección" onPress={close}
        style={[styles.secondary, { backgroundColor: design.subtle }]}
        textStyle={{ color: design.text, fontFamily: design.semibold }} />

      <View style={styles.field}>
        <ThemedText style={[styles.label, { color: design.text, fontFamily: design.semibold }]}>
          Función f(x)
        </ThemedText>
        <TextInput
          accessibilityLabel="Función f(x)"
          value={expression}
          onChangeText={value => { setExpression(value); setResult(null); }}
          placeholder="x^2"
          placeholderTextColor={design.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, { color: design.text, borderColor: design.border,
            backgroundColor: design.surface, fontFamily: design.regular }]}
        />
      </View>

      <View style={styles.row}>
        <View style={styles.half}>
          <ThemedText style={[styles.label, { color: design.text, fontFamily: design.semibold }]}>
            x mínimo
          </ThemedText>
          <TextInput
            accessibilityLabel="x mínimo"
            value={min}
            onChangeText={value => { setMin(value); setResult(null); }}
            keyboardType={DOMAIN_KEYBOARD}
            style={[styles.input, { color: design.text, borderColor: design.border,
              backgroundColor: design.surface, fontFamily: design.regular }]}
          />
        </View>
        <View style={styles.half}>
          <ThemedText style={[styles.label, { color: design.text, fontFamily: design.semibold }]}>
            x máximo
          </ThemedText>
          <TextInput
            accessibilityLabel="x máximo"
            value={max}
            onChangeText={value => { setMax(value); setResult(null); }}
            keyboardType={DOMAIN_KEYBOARD}
            style={[styles.input, { color: design.text, borderColor: design.border,
              backgroundColor: design.surface, fontFamily: design.regular }]}
          />
        </View>
      </View>

      <View style={styles.row}>
        {EXAMPLES.map(example => (
          <Button key={example} title={example}
            onPress={() => { setExpression(example); setResult(null); }}
            style={[styles.example, { backgroundColor: design.subtle }]}
            textStyle={{ color: design.text, fontFamily: design.semibold }} />
        ))}
      </View>

      <Button title="Graficar" onPress={plot}
        style={[styles.primary, { backgroundColor: design.button }]}
        textStyle={{ color: design.onButton, fontFamily: design.semibold }} />

      <ThemedText style={[styles.help, { color: design.muted, fontFamily: design.regular }]}>
        {SYNTAX_HELP}
      </ThemedText>

      {result?.ok ? <GraphFunction result={result} width={graphWidth} height={graphHeight} />
        : result ? (
          <View style={[styles.alert, { backgroundColor: design.surface, borderLeftColor: errorColor }]}>
            <ThemedText accessibilityRole="alert"
              style={{ color: errorColor, fontFamily: design.semibold }}>
              {result.error.message}
            </ThemedText>
          </View>
        ) : (
          <ThemedText style={[styles.help, { color: design.muted, fontFamily: design.regular }]}>
            Elige un ejemplo o escribe tu propia función para ver su curva.
          </ThemedText>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 12 },
  header: { gap: 4 },
  title: { fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  label: { fontSize: 16, lineHeight: 22 },
  field: { gap: 6 },
  half: { flex: 1, gap: 6 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 16 },
  example: { flex: 1, minHeight: 44, borderRadius: 12, paddingHorizontal: 8 },
  primary: { minHeight: 52, borderRadius: 12 },
  secondary: { minHeight: 48, borderRadius: 12 },
  help: { fontSize: 16, lineHeight: 22 },
  alert: { borderLeftWidth: 4, borderRadius: 12, padding: 12 },
});
