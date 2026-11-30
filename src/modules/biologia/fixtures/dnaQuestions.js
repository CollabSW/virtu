const entries = [
  [
    '¿Cuál es la unidad básica del ADN?',
    ['Aminoácido', 'Nucleótido', 'Ácido graso', 'Glucosa'],
    1,
    'Cada nucleótido del ADN contiene desoxirribosa, fosfato y una base nitrogenada.',
  ],
  [
    '¿Con qué base se empareja la adenina en el ADN?',
    ['Citosina', 'Guanina', 'Uracilo', 'Timina'],
    3,
    'En el ADN, la adenina se empareja con la timina mediante dos puentes de hidrógeno.',
  ],
  [
    '¿Qué forma tiene la molécula de ADN de doble cadena?',
    ['Doble hélice', 'Lámina plana', 'Triple hélice', 'Esfera'],
    0,
    'Las dos cadenas complementarias se enrollan entre sí y forman una doble hélice.',
  ],
  [
    '¿Qué componentes forman el esqueleto de cada cadena de ADN?',
    [
      'Dos bases alternadas',
      'Grupos de aminoácidos',
      'Desoxirribosa y fosfato',
      'Glucosa y ribosa',
    ],
    2,
    'El esqueleto de cada cadena alterna desoxirribosa y fosfato. Las bases se proyectan hacia el interior.',
  ],
  [
    'Si una cadena tiene la secuencia 5′-ACG-3′, ¿cuál es su pareja escrita de 3′ a 5′?',
    ['3′-ACG-5′', '3′-TGC-5′', '3′-UGC-5′', '3′-GCA-5′'],
    1,
    'Las cadenas son antiparalelas. A se empareja con T, C con G y G con C.',
  ],
];

export const dnaQuestions = entries.map(
  ([enunciado, options, correctIndex, explanation], index) => ({
    id: index + 1,
    orden: index + 1,
    enunciado,
    opciones: options.map((texto, optionIndex) => ({ id: optionIndex + 1, texto })),
    correctOptionId: correctIndex + 1,
    explanation,
  }),
);
