import type { MasterArea } from '../types/catalog';

const AREA_CLASS_MAP: Record<MasterArea, string> = {
  'Tecnología & IA': 'area-tech',
  'Negocios & Finanzas': 'area-business',
  Ingeniería: 'area-engineering',
  'Ciencias & Salud': 'area-science',
  'Diseño & Arquitectura': 'area-design',
  'Derecho & Políticas': 'area-law',
};

export function getAreaBadgeClass(area: MasterArea): string {
  return AREA_CLASS_MAP[area] ?? 'area-tech';
}
