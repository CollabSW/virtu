import { useState } from 'react';
import { Platform, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/shared/components/Button';
import GraphFunction from '../components/GraphFunction';
import { useCalculusTheme } from '../components/calculusTheme';
import MathKeyboard from '../components/MathKeyboard';
import { graphFunction } from '../services/graphEngine';

const SYNTAX_HELP = 'Operadores: +, -, *, / y ^ (también ×, ÷ y −). Se admite multiplicación implícita, como 2x; usa paréntesis para agrupar. Funciones: sin, cos, tan, sqrt, abs, ln, log y exp; constantes: pi y e.';
const CONTENT_MAX_WIDTH = 620;
const CONTENT_PADDING = 40;
const DOMAIN_KEYBOARD = Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default';
const EXAMPLES = ['x^2', 'sin(x)', '1/x'];

function parseDomain(value) {
  const text = value.trim();
  return text === '' ? Number.NaN : Number(text);
}

export default function GraphScreen({ close, returnLabel = 'Volver a la lección' }) {
  const design = useCalculusTheme();
  const { width } = useWindowDimensions();
  const [expression, setExpression] = useState('');
  const [cursor, setCursor] = useState(0);
  const [min, setMin] = useState('-10');
  const [max, setMax] = useState('10');
  const [result, setResult] = useState(null);
  const [showMathKeyboard, setShowMathKeyboard] = useState(false);

  const safeCursor = Math.max(0, Math.min(cursor, expression.length));

  function insertToken(token) {
    setExpression((prev) => {
      const pos = Math.max(0, Math.min(safeCursor, prev.length));
      return prev.slice(0, pos) + token + prev.slice(pos);
    });
    setCursor(safeCursor + token.length);
    setResult(null);
  }

  function deleteAtCursor() {
    if (safeCursor <= 0) return;
    setExpression((prev) => {
      const pos = Math.max(0, Math.min(safeCursor, prev.length));
      return pos > 0 ? prev.slice(0, pos - 1) + prev.slice(pos) : prev;
    });
    setCursor(Math.max(0, safeCursor - 1));
    setResult(null);
  }

  const graphWidth = Math.max(240, Math.min(width - CONTENT_PADDING, CONTENT_MAX_WIDTH));
  const graphHeight = Math.round(graphWidth * 0.66);
  const errorColor = design.error;

  function plot(nextExpression = expression) {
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

    setShowMathKeyboard(false);
    if (nextExpression !== expression) {
      setExpression(nextExpression);
      setCursor(nextExpression.length);
    }
    setResult(graphFunction(nextExpression, { min: minValue, max: maxValue }));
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
          Explora funciones de Cálculo de forma interactiva.
        </ThemedText>
      </View>

      <Button title={returnLabel} accessibilityLabel={returnLabel} onPress={close}
        style={[styles.secondary, { backgroundColor: design.subtle }]}
        textStyle={{ color: design.text, fontFamily: design.semibold }} />

      <View style={styles.field}>
        <ThemedText style={[styles.label, { color: design.text, fontFamily: design.semibold }]}>
          Función f(x)
        </ThemedText>
        <TextInput
          accessibilityRole="text"
          accessibilityLabel="Función f(x)"
          value={expression}
          onChangeText={value => { setExpression(value); setCursor(value.length); setResult(null); }}
          onSelectionChange={event => setCursor(event.nativeEvent.selection.start)}
          onFocus={() => setShowMathKeyboard(true)}
          onPressIn={() => setShowMathKeyboard(true)}
          showSoftInputOnFocus={false}
          placeholder="x^2"
          placeholderTextColor={design.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, { color: design.text, borderColor: design.border,
            backgroundColor: design.surface, fontFamily: design.regular }]}
        />
      </View>

      {expression ? (
        <ThemedText
          accessibilityLabel={`Expresión actual: f de x igual a ${expression}`}
          style={[styles.expressionPreview, { color: design.text, fontFamily: design.regular }]}
        >
          {`f(x) = ${expression}`}
        </ThemedText>
      ) : null}

      <View accessibilityRole="group" accessibilityLabel="Ejemplos de funciones" style={styles.examples}>
        {EXAMPLES.map(example => (
          <Button
            key={example}
            title={example}
            accessibilityLabel={`Graficar ejemplo ${example}`}
            onPress={() => plot(example)}
            style={[styles.exampleButton, { backgroundColor: design.subtle }]}
            textStyle={{ color: design.primary, fontFamily: design.semibold }}
          />
        ))}
      </View>

      {showMathKeyboard && (
        <MathKeyboard
          visible={showMathKeyboard}
          onKeyPress={insertToken}
          onDelete={deleteAtCursor}
          onClear={() => {
            setExpression('');
            setCursor(0);
            setResult(null);
          }}
          onMoveLeft={() => setCursor(Math.max(0, safeCursor - 1))}
          onMoveRight={() => setCursor(Math.min(expression.length, safeCursor + 1))}
          onSubmit={() => plot()}
          onClose={() => setShowMathKeyboard(false)}
        />
      )}

      <View style={styles.row}>
        <View style={styles.half}>
          <ThemedText style={[styles.label, { color: design.text, fontFamily: design.semibold }]}>
            x mínimo
          </ThemedText>
          <TextInput
            accessibilityRole="text"
            accessibilityLabel="x mínimo"
            value={min}
            onChangeText={value => { setMin(value); setResult(null); }}
            onFocus={() => setShowMathKeyboard(false)}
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
            accessibilityRole="text"
            accessibilityLabel="x máximo"
            value={max}
            onChangeText={value => { setMax(value); setResult(null); }}
            onFocus={() => setShowMathKeyboard(false)}
            keyboardType={DOMAIN_KEYBOARD}
            style={[styles.input, { color: design.text, borderColor: design.border,
              backgroundColor: design.surface, fontFamily: design.regular }]}
          />
        </View>
      </View>

      <Button title="Graficar" onPress={() => plot()}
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
            Escribe una función para ver su curva.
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
  expressionPreview: { fontSize: 16, lineHeight: 24 },
  field: { gap: 6 },
  half: { flex: 1, gap: 6 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  examples: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  exampleButton: { minHeight: 44, paddingHorizontal: 14, borderRadius: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 16 },
  primary: { minHeight: 52, borderRadius: 12 },
  secondary: { minHeight: 48, borderRadius: 12 },
  help: { fontSize: 16, lineHeight: 22 },
  alert: { borderLeftWidth: 4, borderRadius: 12, padding: 12 },
});
