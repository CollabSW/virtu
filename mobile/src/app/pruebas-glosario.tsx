
import { Alert, Platform } from 'react-native';
import { Redirect, router } from 'expo-router';

import {
  CalculusGlossaryContent,
} from '@/modules/calculo/screens/CalculusGlossary';

const demoEntries = [
  {
    id: 'demo-1',
    titulo: 'Dominio (Dom f)',
    tematica: 'Definición Axiomática',
    definicion:
      'Conjunto de valores reales para los cuales una función está definida.',
    renderizacion:
      'Dom(f) = \\{x \\in \\mathbb{R}: f(x)\\text{ existe}\\}',
  },
  {
    id: 'demo-2',
    titulo: 'Asíntota Vertical',
    tematica: 'Límites y Continuidad',
    definicion:
      'Recta vertical a la cual una función se aproxima indefinidamente.',
    renderizacion:
      '\\lim_{x \\to c} f(x)=\\pm\\infty',
  },
  {
    id: 'demo-3',
    titulo: 'Función Racional General',
    tematica: 'Álgebra Funcional',
    definicion:
      'Cociente de polinomios cuyo denominador debe ser distinto de cero.',
    renderizacion:
      'f(x)=\\frac{P(x)}{Q(x)},\\quad Q(x)\\neq0',
  },
  {
    id: 'demo-4',
    titulo: 'Pendiente de la Recta Secante',
    tematica: 'Cálculo Diferencial',
    definicion:
      'Representa la razón de cambio promedio de una función.',
    renderizacion:
      'm=\\frac{f(x+h)-f(x)}{h}',
  },
  {
    id: 'demo-5',
    titulo: 'Hipérbola',
    tematica: 'Funciones racionales',
    definicion:
      'Función con discontinuidad y asíntota vertical en x = 1.',
    renderizacion:
      'f(x)=\\frac{1}{x-1}',
  },
  {
    id: 'demo-6',
    titulo: 'Derivada',
    tematica: 'Cálculo Diferencial',
    definicion:
      'Razón de cambio instantánea de una función.',
    renderizacion:
      "f'(x)=\\lim_{h\\to0}\\frac{f(x+h)-f(x)}{h}",
  },
  {
    id: 'demo-7',
    titulo: 'Función cuadrática',
    tematica: 'Funciones algebraicas',
    definicion:
      'Ejemplo de una función polinómica de segundo grado.',
    renderizacion: 'f(x)=x^2',
  },
];

const demoMappings = [
  {
    conceptId: 'demo-5',
    title: 'Hipérbola',
    expression: '1/(x-1)',
    xMin: -5,
    xMax: 5,
    validated: true,
  },
  {
    conceptId: 'demo-7',
    title: 'Función cuadrática',
    expression: 'x^2',
    xMin: -5,
    xMax: 5,
    validated: true,
  },
];

async function demoRequest(path: string) {
  const query = path.split('?q=')[1];

  if (!query) {
    return demoEntries;
  }

  const search = decodeURIComponent(query).toLowerCase();

  return demoEntries.filter(item =>
    [
      item.titulo,
      item.tematica,
      item.definicion,
      item.renderizacion,
    ].some(value =>
      value.toLowerCase().includes(search)
    )
  );
}

type GraphData = {
  expression: string;
  xMin: number;
  xMax: number;
};

function previewGraph(graph: GraphData) {
  const message =
    `Función: ${graph.expression}\n` +
    `Intervalo: [${graph.xMin}, ${graph.xMax}]\n\n` +
    'Prueba de transferencia de parámetros. ' +
    'Integración real pendiente de T17.';

  if (Platform.OS === 'web') {
    window.alert(message);
  } else {
    Alert.alert('Prueba T18', message);
  }
}

export default function GlossaryPreviewRoute() {
  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return (
    <CalculusGlossaryContent
      close={() => router.replace('/')}
      request={demoRequest}
      graphMappings={demoMappings}
      onOpenGraph={previewGraph}
      preview={true}
    />
  );
}
