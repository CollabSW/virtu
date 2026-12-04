import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCalculusTheme } from './calculusTheme';

const MAIN_ROWS = [
  [
    { label: 'x', token: 'x', kind: 'var', a11y: 'Insertar x' },
    { label: '(', token: '(', kind: 'symbol', a11y: 'Insertar (' },
    { label: ')', token: ')', kind: 'symbol', a11y: 'Insertar )' },
    { label: '7', token: '7', kind: 'num', a11y: 'Insertar 7' },
    { label: '8', token: '8', kind: 'num', a11y: 'Insertar 8' },
    { label: '9', token: '9', kind: 'num', a11y: 'Insertar 9' },
    { label: '÷', token: '÷', kind: 'op', a11y: 'Insertar división' },
  ],
  [
    { label: 'x²', token: 'x^2', kind: 'fn', a11y: 'Insertar x al cuadrado' },
    { label: '^', token: '^', kind: 'fn', a11y: 'Insertar ^' },
    { label: '√', token: 'sqrt(', kind: 'fn', a11y: 'Insertar raíz cuadrada' },
    { label: '4', token: '4', kind: 'num', a11y: 'Insertar 4' },
    { label: '5', token: '5', kind: 'num', a11y: 'Insertar 5' },
    { label: '6', token: '6', kind: 'num', a11y: 'Insertar 6' },
    { label: '×', token: '×', kind: 'op', a11y: 'Insertar multiplicación' },
  ],
  [
    { label: 'sin', token: 'sin(', kind: 'fn', a11y: 'Insertar seno' },
    { label: 'cos', token: 'cos(', kind: 'fn', a11y: 'Insertar coseno' },
    { label: 'tan', token: 'tan(', kind: 'fn', a11y: 'Insertar tangente' },
    { label: '1', token: '1', kind: 'num', a11y: 'Insertar 1' },
    { label: '2', token: '2', kind: 'num', a11y: 'Insertar 2' },
    { label: '3', token: '3', kind: 'num', a11y: 'Insertar 3' },
    { label: '−', token: '−', kind: 'op', a11y: 'Insertar resta' },
  ],
  [
    { label: 'π', token: 'pi', kind: 'fn', a11y: 'Insertar pi' },
    { label: 'e', token: 'e', kind: 'fn', a11y: 'Insertar e' },
    { label: '|x|', token: 'abs(', kind: 'fn', a11y: 'Insertar valor absoluto' },
    { label: '.', token: '.', kind: 'num', a11y: 'Insertar punto decimal' },
    { label: '0', token: '0', kind: 'num', a11y: 'Insertar 0' },
    { label: 'C', action: 'clear', kind: 'danger', a11y: 'Limpiar expresión' },
    { label: '+', token: '+', kind: 'op', a11y: 'Insertar suma' },
  ],
];

const FUNCTION_ROWS = [
  [
    { label: 'x', token: 'x', kind: 'var', a11y: 'Insertar x' },
    { label: 'sin(', token: 'sin(', kind: 'fn', a11y: 'Insertar sin(' },
    { label: 'cos(', token: 'cos(', kind: 'fn', a11y: 'Insertar cos(' },
    { label: 'tan(', token: 'tan(', kind: 'fn', a11y: 'Insertar tan(' },
  ],
  [
    { label: '√(', token: 'sqrt(', kind: 'fn', a11y: 'Insertar sqrt(' },
    { label: 'ln(', token: 'ln(', kind: 'fn', a11y: 'Insertar ln(' },
    { label: 'log(', token: 'log(', kind: 'fn', a11y: 'Insertar log(' },
    { label: 'exp(', token: 'exp(', kind: 'fn', a11y: 'Insertar exp(' },
  ],
  [
    { label: 'x²', token: 'x^2', kind: 'symbol', a11y: 'Insertar x^2' },
    { label: 'xⁿ', token: 'x^', kind: 'symbol', a11y: 'Insertar x elevado a potencia' },
    { label: '1/x', token: '1/x', kind: 'symbol', a11y: 'Insertar 1/x' },
    { label: '|x|', token: 'abs(', kind: 'fn', a11y: 'Insertar abs(' },
  ],
  [
    { label: 'π', token: 'pi', kind: 'symbol', a11y: 'Insertar pi' },
    { label: 'e', token: 'e', kind: 'symbol', a11y: 'Insertar e' },
    { label: '(', token: '(', kind: 'symbol', a11y: 'Insertar (' },
    { label: ')', token: ')', kind: 'symbol', a11y: 'Insertar )' },
  ],
];

export default function MathKeyboard({
  onKeyPress,
  onDelete,
  onClear,
  onMoveLeft,
  onMoveRight,
  onSubmit,
  onClose,
  visible = true,
}) {
  const design = useCalculusTheme();
  const [tab, setTab] = useState('main');

  if (!visible) return null;

  const rows = tab === 'main' ? MAIN_ROWS : FUNCTION_ROWS;

  function paletteFor(kind) {
    if (kind === 'var') {
      return {
        bg: design.successSurface,
        text: design.success,
        border: design.success,
        borderWidth: 1.5,
        font: design.bold,
      };
    }
    if (kind === 'num') {
      return { bg: design.surface, text: design.text, border: design.border, font: design.semibold };
    }
    if (kind === 'op') {
      return { bg: design.subtle, text: design.primary, border: design.border, font: design.bold };
    }
    if (kind === 'danger') {
      return {
        bg: design.errorSurface,
        text: design.errorOnSurface,
        border: design.border,
        font: design.semibold,
      };
    }
    if (kind === 'fn') {
      return { bg: design.background, text: design.text, border: design.border, font: design.regular };
    }
    return { bg: design.background, text: design.text, border: design.border, font: design.semibold };
  }

  return (
    <View
      testID="teclado-matematico"
      style={[styles.container, { backgroundColor: design.surface, borderColor: design.border }]}>
      <View style={[styles.tabs, { borderBottomColor: design.border }]}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === 'main' }}
          onPress={() => setTab('main')}
          style={[
            styles.tab,
            tab === 'main' && { borderBottomColor: design.primary, borderBottomWidth: 2 },
          ]}>
          <Text
            style={[
              styles.tabText,
              {
                color: tab === 'main' ? design.primary : design.muted,
                fontFamily: tab === 'main' ? design.semibold : design.regular,
              },
            ]}>
            123  + −
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === 'functions' }}
          onPress={() => setTab('functions')}
          style={[
            styles.tab,
            tab === 'functions' && { borderBottomColor: design.primary, borderBottomWidth: 2 },
          ]}>
          <Text
            style={[
              styles.tabText,
              {
                color: tab === 'functions' ? design.primary : design.muted,
                fontFamily: tab === 'functions' ? design.semibold : design.regular,
              },
            ]}>
            f(x)  ln  eˣ
          </Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((item) => {
              const palette = paletteFor(item.kind);
              return (
                <Pressable
                  key={item.a11y}
                  accessibilityRole="button"
                  accessibilityLabel={item.a11y}
                  onPress={() => {
                    if (item.action === 'clear') {
                      onClear?.();
                    } else if (item.token) {
                      onKeyPress?.(item.token);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.key,
                    {
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                      borderWidth: palette.borderWidth ?? StyleSheet.hairlineWidth,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[
                      item.kind === 'num' || item.kind === 'var' ? styles.numText : styles.keyText,
                      { color: palette.text, fontFamily: palette.font },
                    ]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.bottomBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar teclado matemático"
          onPress={onClose}
          style={({ pressed }) => [
            styles.navKey,
            { backgroundColor: design.background, borderColor: design.border, opacity: pressed ? 0.7 : 1 },
          ]}>
          <Text style={[styles.navText, { color: design.text, fontFamily: design.semibold }]}>Listo</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mover cursor a la izquierda"
          onPress={onMoveLeft}
          style={({ pressed }) => [
            styles.navKey,
            { backgroundColor: design.background, borderColor: design.border, opacity: pressed ? 0.7 : 1 },
          ]}>
          <Text style={[styles.navText, { color: design.text, fontFamily: design.semibold }]}>←</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mover cursor a la derecha"
          onPress={onMoveRight}
          style={({ pressed }) => [
            styles.navKey,
            { backgroundColor: design.background, borderColor: design.border, opacity: pressed ? 0.7 : 1 },
          ]}>
          <Text style={[styles.navText, { color: design.text, fontFamily: design.semibold }]}>→</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Borrar último símbolo"
          onPress={onDelete}
          style={({ pressed }) => [
            styles.navKey,
            { backgroundColor: design.errorSurface, borderColor: design.border, opacity: pressed ? 0.7 : 1 },
          ]}>
          <Text style={[styles.navText, { color: design.errorOnSurface, fontFamily: design.semibold }]}>⌫</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ir y graficar función"
          onPress={onSubmit}
          style={({ pressed }) => [
            styles.goKey,
            { backgroundColor: design.button, opacity: pressed ? 0.8 : 1 },
          ]}>
          <Text style={[styles.goText, { color: design.onButton, fontFamily: design.bold }]}>Ir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 6,
    gap: 6,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: { fontSize: 15, lineHeight: 20 },
  grid: { gap: 4 },
  row: { flexDirection: 'row', gap: 4 },
  key: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  keyText: { fontSize: 15, lineHeight: 20 },
  numText: { fontSize: 18, lineHeight: 22 },
  bottomBar: { flexDirection: 'row', gap: 4, paddingTop: 2 },
  navKey: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: { fontSize: 15, lineHeight: 20 },
  goKey: {
    flex: 1.5,
    minHeight: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goText: { fontSize: 16, lineHeight: 22 },
});
