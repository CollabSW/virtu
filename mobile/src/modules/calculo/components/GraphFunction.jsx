import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { useCalculusTheme } from './calculusTheme';

const PLOT_PADDING = { top: 16, right: 14, bottom: 22, left: 28 };
const AXIS_ARROW = 5.5;
const CURVE_WIDTH = 2.3;

function formatNumber(value) {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(6));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

/** Paso "bonito" (1, 2, 5 × 10ⁿ) para repartir la cuadrícula y los rótulos. */
function niceStep(range, target) {
  if (!(range > 0)) return 1;
  const rough = range / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / power;
  const factor = normalized < 1.5 ? 1 : normalized < 3 ? 2 : normalized < 7 ? 5 : 10;
  return factor * power;
}

function ticksIn(min, max, target) {
  const step = niceStep(max - min, target);
  const first = Math.ceil(min / step) * step;
  const count = Math.floor((max - first) / step) + 1;
  return Array.from({ length: Math.max(0, count) }, (_, index) => {
    const value = first + index * step;
    return Math.abs(value) < step * 1e-9 ? 0 : value;
  });
}

function branchPath(points, sx, sy) {
  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${sx(point.x).toFixed(2)} ${sy(point.y).toFixed(2)}`)
    .join(' ');
}

export default function GraphFunction({ result, width = 320, height = 220 }) {
  const design = useCalculusTheme();
  const branches = result?.branches ?? [];
  const discontinuities = result?.discontinuities ?? [];
  const domain = result?.xDomain ?? { min: -10, max: 10 };

  const plotLeft = PLOT_PADDING.left;
  const plotRight = Math.max(plotLeft + 1, width - PLOT_PADDING.right);
  const plotTop = PLOT_PADDING.top;
  const plotBottom = Math.max(plotTop + 1, height - PLOT_PADDING.bottom);

  const values = branches.flatMap((branch) => branch.points.map((point) => point.y)).filter(Number.isFinite);
  let yMin = values.length ? Math.min(...values) : -1;
  let yMax = values.length ? Math.max(...values) : 1;
  if (yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  }
  const yPadding = (yMax - yMin) * 0.1;
  yMin -= yPadding;
  yMax += yPadding;

  const sx = (x) => plotLeft + ((x - domain.min) / (domain.max - domain.min)) * (plotRight - plotLeft);
  const sy = (y) => plotBottom - ((y - yMin) / (yMax - yMin)) * (plotBottom - plotTop);

  // Los ejes se dibujan donde vale 0; si 0 queda fuera del dominio, se pegan al borde.
  const axisY = yMin <= 0 && yMax >= 0 ? sy(0) : yMin > 0 ? plotBottom : plotTop;
  const axisX = domain.min <= 0 && domain.max >= 0 ? sx(0) : domain.min > 0 ? plotLeft : plotRight;

  const xTicks = ticksIn(domain.min, domain.max, 5);
  const yTicks = ticksIn(yMin, yMax, 4);
  const firstDiscontinuity = discontinuities[0];

  const summary = [
    `Gráfica cartesiana de f(x) en el dominio de ${formatNumber(domain.min)} a ${formatNumber(domain.max)}.`,
    `${branches.length} ${branches.length === 1 ? 'rama' : 'ramas'}.`,
    discontinuities.length
      ? `Asíntota vertical en x = ${formatNumber(firstDiscontinuity.x)}.`
      : 'Sin asíntotas verticales.',
  ].join(' ');

  return (
    <View style={[styles.card, { backgroundColor: design.surface }]}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <Image
            source={require('../../../../assets/figma/matias/trend.svg')}
            style={{ width: 16.667, height: 15.833 }}
            contentFit="contain"
            accessible={false}
          />
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: design.text, fontFamily: design.semibold }]}>
            Visualización cartesiana
          </Text>
        </View>
        {discontinuities.map((discontinuity) => (
          <View key={discontinuity.x} style={[styles.badge, { backgroundColor: design.errorSurface }]}>
            <Text
              testID="badge-asintota"
              style={[styles.badgeText, { color: design.errorOnSurface, fontFamily: design.semibold }]}>
              {`Asíntota: x = ${formatNumber(discontinuity.x)}`}
            </Text>
          </View>
        ))}
      </View>

      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={summary}
        style={[styles.canvas, { aspectRatio: Math.max(0.1, width / height) }]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} testID="grafica-cartesiana">
          {xTicks.map((tick) => (
            <Line
              key={`grid-x-${tick}`}
              x1={sx(tick)}
              y1={plotTop}
              x2={sx(tick)}
              y2={plotBottom}
              stroke={design.border}
              strokeWidth={1}
            />
          ))}
          {yTicks.map((tick) => (
            <Line
              key={`grid-y-${tick}`}
              x1={plotLeft}
              y1={sy(tick)}
              x2={plotRight}
              y2={sy(tick)}
              stroke={design.border}
              strokeWidth={1}
            />
          ))}

          <Line
            x1={plotLeft}
            y1={axisY}
            x2={plotRight}
            y2={axisY}
            stroke={design.muted}
            strokeWidth={1.1}
            strokeOpacity={0.65}
          />
          <Line
            x1={axisX}
            y1={plotBottom}
            x2={axisX}
            y2={plotTop}
            stroke={design.muted}
            strokeWidth={1.1}
            strokeOpacity={0.65}
          />
          <Path
            d={`M${plotRight - AXIS_ARROW} ${axisY - AXIS_ARROW / 2}L${plotRight} ${axisY}L${plotRight - AXIS_ARROW} ${axisY + AXIS_ARROW / 2}Z`}
            fill={design.muted}
            fillOpacity={0.65}
          />
          <Path
            d={`M${axisX - AXIS_ARROW / 2} ${plotTop + AXIS_ARROW}L${axisX} ${plotTop}L${axisX + AXIS_ARROW / 2} ${plotTop + AXIS_ARROW}Z`}
            fill={design.muted}
            fillOpacity={0.65}
          />

          {xTicks.map((tick) => (
            <Line
              key={`tick-x-${tick}`}
              x1={sx(tick)}
              y1={axisY - 2.7}
              x2={sx(tick)}
              y2={axisY + 2.7}
              stroke={design.muted}
              strokeWidth={1}
              strokeOpacity={0.65}
            />
          ))}
          {xTicks.map((tick) => {
            const isOrigin = tick === 0;
            const anchor = isOrigin && axisX > plotLeft + 12 ? 'end' : 'middle';
            const labelX = isOrigin && anchor === 'end' ? axisX - 4 : sx(tick);
            return (
              <SvgText
                key={`label-x-${tick}`}
                x={labelX}
                y={axisY + 13}
                fontSize={12}
                fill={design.muted}
                fontFamily={design.regular}
                textAnchor={anchor}>
                {formatNumber(tick)}
              </SvgText>
            );
          })}
          <SvgText
            x={plotRight}
            y={axisY + 13}
            fontSize={14}
            fontWeight="600"
            fill={design.muted}
            textAnchor="end">
            X
          </SvgText>
          <SvgText
            x={axisX + 5}
            y={plotTop + 11}
            fontSize={14}
            fontWeight="600"
            fill={design.muted}
            textAnchor="start">
            Y
          </SvgText>

          {discontinuities.map((discontinuity) => {
            const asymptoteX = sx(discontinuity.x);
            return (
              <Line
                key={`asintota-${discontinuity.x}`}
                testID="asintota"
                x1={asymptoteX}
                y1={plotTop}
                x2={asymptoteX}
                y2={plotBottom}
                stroke={design.error}
                strokeWidth={1.6}
                strokeDasharray="4 4"
              />
            );
          })}

          {branches.map((branch, index) => (
            <Path
              key={`rama-${index}`}
              testID={`rama-${index}`}
              d={branchPath(branch.points, sx, sy)}
              fill="none"
              stroke={design.success}
              strokeWidth={CURVE_WIDTH}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {discontinuities.map((discontinuity) => {
            const asymptoteX = sx(discontinuity.x);
            const markerY = Math.min(plotBottom, Math.max(plotTop, sy(0)));
            return (
              <Circle
                key={`punto-${discontinuity.x}`}
                testID="punto-abierto"
                cx={asymptoteX}
                cy={markerY}
                r={4.5}
                fill={design.surface}
                stroke={design.error}
                strokeWidth={1.8}
              />
            );
          })}

          {discontinuities.map((discontinuity) => {
            const asymptoteX = sx(discontinuity.x);
            const labelX = Math.min(plotRight - 12, Math.max(plotLeft + 12, asymptoteX));
            return (
              <SvgText
                key={`etiqueta-asintota-${discontinuity.x}`}
                x={labelX}
                y={axisY + 25}
                fontSize={12}
                fontWeight="600"
                fill={design.error}
                textAnchor="middle">
                {`x = ${formatNumber(discontinuity.x)}`}
              </SvgText>
            );
          })}
        </Svg>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: design.success }]} />
          <Text style={[styles.legendText, { color: design.muted, fontFamily: design.regular }]}>
            Ramas de f(x)
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDash, { borderColor: design.error }]} />
          <Text style={[styles.legendText, { color: design.muted, fontFamily: design.regular }]}>
            Asíntota vertical (no definida)
          </Text>
        </View>
        {firstDiscontinuity && (
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { borderColor: design.error, backgroundColor: design.surface },
              ]}
            />
            <Text style={[styles.legendText, { color: design.muted, fontFamily: design.regular }]}>
              {`x = ${formatNumber(firstDiscontinuity.x)} no pertenece`}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 18, lineHeight: 26 },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 14, lineHeight: 20 },
  canvas: { width: '100%', overflow: 'hidden' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendLine: { width: 12, height: 2, borderRadius: 1 },
  legendDash: { width: 12, borderBottomWidth: 2, borderStyle: 'dashed' },
  legendDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  legendText: { fontSize: 14, lineHeight: 20 },
});
