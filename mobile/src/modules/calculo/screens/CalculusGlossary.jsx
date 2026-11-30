
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useAuth } from '@/shared/context/AuthContext';
import MathFormula from '@/shared/components/MathFormula';
import { APP_SLUG } from '@/config/apiConfig';

import {
  getValidatedGraph,
  CALCULUS_GRAPH_MAPPINGS,
} from '../utils/calculusGraphMapping';

const FILTERS = [
  'Todos',
  'Conceptos',
  'Fórmulas',
  'Gráficas',
];

function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function adaptEntries(data) {
  if (!Array.isArray(data)) {
    throw new Error(
      'El servidor devolvió un glosario inválido.'
    );
  }

  return data.map(item => {
    if (
      !item ||
      item.id == null ||
      typeof item.titulo !== 'string' ||
      typeof item.definicion !== 'string' ||
      typeof item.tematica !== 'string' ||
      (
        item.renderizacion != null &&
        typeof item.renderizacion !== 'string'
      )
    ) {
      throw new Error(
        'El servidor devolvió un glosario inválido.'
      );
    }

    return {
      id: String(item.id),
      title: item.titulo,
      topic: item.tematica,
      definition: item.definicion,
      rendering: item.renderizacion,
    };
  });
}

/**
 * @typedef {{
 *   expression: string,
 *   xMin: number,
 *   xMax: number
 * }} GraphData
 */

/**
 * @param {{
 *   close: () => void,
 *   onOpenGraph?: (graph: GraphData) => void,
 *   graphMappings?: any[]
 * }} props
 */
export default function CalculusGlossary({
  close,
  onOpenGraph,
  graphMappings = CALCULUS_GRAPH_MAPPINGS,
}) {
  const { request, restoring, user } = useAuth();

  return (
    <CalculusGlossaryContent
      close={close}
      request={request}
      restoring={restoring}
      sessionUser={user}
      onOpenGraph={onOpenGraph}
      graphMappings={graphMappings}
    />
  );
}

/**
 * @param {{
 *   close?: () => void,
 *   request: (path: string) => Promise<any>,
 *   restoring?: boolean,
 *   sessionUser?: any,
 *   onOpenGraph?: (graph: GraphData) => void,
 *   graphMappings?: any[],
 *   preview?: boolean
 * }} props
 */
export function CalculusGlossaryContent({
  close,
  request,
  restoring = false,
  sessionUser = null,
  onOpenGraph,
  graphMappings = CALCULUS_GRAPH_MAPPINGS,
  preview = false,
}) {
  const [entries, setEntries] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  const search = query.trim().toLowerCase();

  // T20 - Consulta del glosario y parámetro q.

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    if (restoring) {
      return () => {
        active = false;
      };
    }

    const path = search
      ? `/glosarios/${APP_SLUG}?q=${encodeURIComponent(search)}`
      : `/glosarios/${APP_SLUG}`;

    async function loadGlossary() {
      try {
        const data = await request(path);
        const adapted = adaptEntries(data);

        if (active) {
          setEntries(adapted);
        }
      } catch (failure) {
        if (active) {
          setEntries([]);

          setError(
            failure?.message ||
            'No se pudo cargar el glosario.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadGlossary();

    return () => {
      active = false;
    };
  }, [
    request,
    restoring,
    sessionUser,
    search,
    retry,
  ]);

  // T20 - Búsqueda local complementaria.

  const filteredEntries = entries.filter(item => {
    const matchesSearch = [
      item.title,
      item.topic,
      item.definition,
      item.rendering,
    ].some(value =>
      normalize(value).includes(normalize(search))
    );

    const graph = getValidatedGraph(
      item,
      graphMappings
    );

    const matchesFilter =
      filter === 'Todos' ||
      filter === 'Conceptos' ||
      (
        filter === 'Fórmulas' &&
        Boolean(item.rendering)
      ) ||
      (
        filter === 'Gráficas' &&
        graph !== null
      );

    return matchesSearch && matchesFilter;
  });

  function clearSearch() {
    setQuery('');
    setFilter('Todos');
  }

  function getSectionTitle() {
    if (filter === 'Fórmulas') {
      return 'Fórmulas clave';
    }

    if (filter === 'Gráficas') {
      return 'Gráficas cartesianas de referencia';
    }

    return 'Conceptos matemáticos fundamentales';
  }

  // T18 - Transferencia segura al graficador.

  function openGraph(item) {
    const graph = getValidatedGraph(
      item,
      graphMappings
    );

    if (
      graph &&
      typeof onOpenGraph === 'function'
    ) {
      onOpenGraph(graph);
    }
  }

  return (
    <View style={styles.screen}>

      {/* Encabezado */}

      <View style={styles.header}>
        {typeof close === 'function' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver a Cálculo"
            onPress={close}
            style={styles.backButton}
          >
            <Text style={styles.back}>‹</Text>
          </Pressable>
        )}

        <Text style={styles.brand}>Virtu</Text>

        <Text style={styles.badge}>Cálculo</Text>
      </View>

      {/* Contenido con desplazamiento vertical */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* Aviso exclusivo para desarrollo */}

        {preview && (
          <View style={styles.previewBanner}>
            <Text style={styles.previewText}>
              SOLO DESARROLLO — Datos ficticios.
              No corresponden al backend real.
            </Text>
          </View>
        )}

        {/* Información principal */}

        <View style={styles.libraryRow}>
          <Text style={styles.library}>
            ▣ Biblioteca Virtu
          </Text>

          <Text style={styles.version}>
            v2.4 · Cálculo Diferencial
          </Text>
        </View>

        <Text
          accessibilityRole="header"
          style={styles.title}
        >
          Glosario y Recursos
        </Text>

        <Text style={styles.subtitle}>
          Consulta de definiciones formales,
          formulaciones analíticas y modelos
          cartesianos interactivos.
        </Text>

        {/* Buscador */}

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.search}
            placeholder="Buscar término, fórmula o gráfica..."
            placeholderTextColor="#70798C"
            accessibilityLabel="Buscar en el glosario"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />

          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Borrar búsqueda"
              onPress={clearSearch}
            >
              <Text style={styles.clearIcon}>×</Text>
            </Pressable>
          )}
        </View>

        {/* Filtros horizontales */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map(name => (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityState={{
                selected: filter === name,
              }}
              onPress={() => setFilter(name)}
              style={[
                styles.filter,
                filter === name &&
                  styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === name &&
                    styles.activeText,
                ]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Estado de carga */}

        {loading ? (
          <View style={styles.status}>
            <ActivityIndicator
              size="large"
              color="#2558E9"
              accessibilityLabel="Cargando glosario"
            />

            <Text style={styles.subtitle}>
              Cargando glosario...
            </Text>
          </View>

        ) : error ? (

          /* Estado de error */

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              No se pudo cargar el glosario
            </Text>

            <Text
              style={styles.error}
              accessibilityRole="alert"
            >
              {error}
            </Text>

            <Pressable
              style={styles.button}
              accessibilityRole="button"
              onPress={() =>
                setRetry(value => value + 1)
              }
            >
              <Text style={styles.buttonText}>
                Reintentar glosario
              </Text>
            </Pressable>
          </View>

        ) : (

          /* Contenido del glosario */

          <>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionDot} />

              <Text style={styles.section}>
                {getSectionTitle()}
              </Text>

              <Text style={styles.counter}>
                {filteredEntries.length}
              </Text>
            </View>

            {filteredEntries.length === 0 ? (

              /* Estado sin coincidencias */

              <View style={styles.card}>
                <Text
                  style={styles.cardTitle}
                  accessibilityLiveRegion="polite"
                >
                  No hay resultados
                </Text>

                <Text style={styles.subtitle}>
                  No se encontraron coincidencias.
                </Text>

                {filter === 'Gráficas' && (
                  <Text style={styles.subtitle}>
                    No existen funciones graficables
                    validadas para esta búsqueda.
                  </Text>
                )}

                <Pressable
                  accessibilityRole="button"
                  onPress={clearSearch}
                >
                  <Text style={styles.link}>
                    Limpiar búsqueda
                  </Text>
                </Pressable>
              </View>

            ) : (

              /* Tarjetas de conceptos */

              filteredEntries.map(item => {
                const graph = getValidatedGraph(
                  item,
                  graphMappings
                );

                const showGraph =
                  graph !== null &&
                  typeof onOpenGraph === 'function';

                return (
                  <View
                    key={item.id}
                    style={styles.card}
                  >

                    {/* Temática */}

                    {!!item.topic && (
                      <Text style={styles.topic}>
                        {item.topic}
                      </Text>
                    )}

                    {/* Título */}

                    <Text style={styles.cardTitle}>
                      {item.title}
                    </Text>

                    {/* Definición */}

                    <Text style={styles.definition}>
                      {item.definition}
                    </Text>

                    {/* Fórmula matemática */}

                    {!!item.rendering && (
                      <View style={styles.formula}>
                        <MathFormula
                          key={`${item.id}-${item.rendering}`}
                          expression={item.rendering}
                        />
                      </View>
                    )}

                    {/* T18 - Funciones graficables */}

                    {showGraph && (
                      <View style={styles.graphContainer}>
                        <Text style={styles.graphLabel}>
                          Función graficable
                        </Text>

                        <Text style={styles.graphExpression}>
                          f(x) = {graph.expression}
                        </Text>

                        <Text style={styles.graphDomain}>
                          Intervalo de visualización:
                          {' '}
                          [{graph.xMin}, {graph.xMax}]
                        </Text>

                        <Pressable
                          style={styles.graphButton}
                          accessibilityRole="button"
                          accessibilityLabel={
                            `Ver gráfica de ${item.title}`
                          }
                          onPress={() =>
                            openGraph(item)
                          }
                        >
                          <Text style={styles.graphButtonText}>
                            Ver gráfica →
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                );
              })
            )}

            <Text style={styles.footer}>
              Biblioteca matemática · Virtu Cálculo
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/* Estilos visuales basados en Figma */

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#F5F6FC',
  },

  scroll: {
    flex: 1,
  },

  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0F7',
  },

  backButton: {
    position: 'absolute',
    left: 12,
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  back: {
    fontSize: 28,
    color: '#102238',
  },

  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: '#102238',
  },

  badge: {
    backgroundColor: '#E5ECFF',
    color: '#2558E9',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
    fontSize: 12,
  },

  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },

  libraryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  library: {
    color: '#6941C6',
    backgroundColor: '#EDE7FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '600',
  },

  version: {
    fontSize: 11,
    color: '#525B6D',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#102238',
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#525B6D',
  },

  searchContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E9F2',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    minHeight: 48,
    gap: 8,
  },

  searchIcon: {
    fontSize: 25,
    color: '#525B6D',
  },

  search: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
    color: '#102238',
    fontSize: 13,
  },

  clearIcon: {
    fontSize: 24,
    color: '#525B6D',
    paddingHorizontal: 6,
  },

  filters: {
    gap: 8,
    paddingVertical: 4,
  },

  filter: {
    backgroundColor: '#DDE7FC',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 40,
    justifyContent: 'center',
  },

  activeFilter: {
    backgroundColor: '#2558E9',
  },

  filterText: {
    color: '#25354B',
    fontWeight: '600',
    fontSize: 12,
  },

  activeText: {
    color: '#FFFFFF',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },

  sectionDot: {
    width: 7,
    height: 7,
    backgroundColor: '#6941C6',
    borderRadius: 4,
  },

  section: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#102238',
  },

  counter: {
    fontSize: 12,
    color: '#525B6D',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#EDF0F7',
  },

  topic: {
    color: '#6941C6',
    backgroundColor: '#EDE7FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '600',
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#102238',
  },

  definition: {
    fontSize: 14,
    lineHeight: 22,
    color: '#465064',
  },

  formula: {
    backgroundColor: '#EAF0FE',
    padding: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },

  status: {
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },

  error: {
    color: '#B42318',
    fontSize: 14,
  },

  button: {
    backgroundColor: '#2558E9',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  link: {
    color: '#2558E9',
    fontWeight: '600',
  },

  graphContainer: {
    backgroundColor: '#F0F5FF',
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginTop: 4,
  },

  graphLabel: {
    color: '#007C80',
    fontSize: 12,
    fontWeight: '700',
  },

  graphExpression: {
    color: '#102238',
    fontSize: 16,
    fontWeight: '600',
  },

  graphDomain: {
    color: '#525B6D',
    fontSize: 12,
    lineHeight: 18,
  },

  graphButton: {
    backgroundColor: '#E3ECFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },

  graphButtonText: {
    color: '#2558E9',
    fontSize: 14,
    fontWeight: '700',
  },

  previewBanner: {
    backgroundColor: '#FFF2D8',
    padding: 12,
    borderRadius: 8,
  },

  previewText: {
    color: '#795000',
    fontSize: 12,
    fontWeight: '600',
  },

  footer: {
    textAlign: 'center',
    color: '#70798C',
    fontSize: 12,
    paddingVertical: 16,
  },

});
