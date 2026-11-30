export const STUDY_STATUS = Object.freeze({ STUDIED: 'ESTUDIADO', PENDING: 'PENDIENTE' });
export const STUDY_STATUS_LABEL = Object.freeze({ ESTUDIADO: 'Estudiado', PENDIENTE: 'Pendiente' });

export function isStudied(status) {
  return status === STUDY_STATUS.STUDIED;
}
