import { ROLES } from '../../config/roles';
import AppText from './AppText';
import Card from './Card';

export default function UserInfoCard({ usuario }) {
  if (!usuario) return null;
  const isTeacher = usuario.rol === ROLES.DOCENTE;
  const role = isTeacher ? 'Docente' : 'Estudiante';
  const course = isTeacher
    ? usuario.cursos
        ?.map((item) => item.nombre)
        .filter(Boolean)
        .join(', ')
    : usuario.curso?.nombre;
  const details = [role, usuario.colegio?.nombre, course].filter(Boolean);
  return (
    <Card>
      {usuario.nombreCompleto && <AppText variant="bodyStrong">{usuario.nombreCompleto}</AppText>}
      <AppText color="textSecondary">{details.join(' · ')}</AppText>
    </Card>
  );
}
