import { supabase } from './supabaseClient';
import { GananciasMensuales } from '../types/db';

export const getMonthlyEarnings = async (): Promise<GananciasMensuales[]> => {
  const { data, error } = await supabase
    .from('alquiler')
    .select('fecha_fin, valor_total')
    .not('valor_total', 'is', null)
    .not('fecha_fin', 'is', null)
    .order('fecha_fin', { ascending: false });

  if (error) throw error;

  const earningsByMonth = new Map<string, number>();

  data.forEach(alquiler => {
    if (alquiler.fecha_fin && alquiler.valor_total) {
      const date = new Date(alquiler.fecha_fin);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const current = earningsByMonth.get(key) || 0;
      earningsByMonth.set(key, current + Number(alquiler.valor_total));
    }
  });

  const result: GananciasMensuales[] = Array.from(earningsByMonth.entries())
    .map(([key, total]) => {
      const [anio, mes] = key.split('-');
      return {
        mes: new Date(Number(anio), Number(mes) - 1).toLocaleString('es', { month: 'long', year: 'numeric' }),
        anio: Number(anio),
        total: Math.round(total * 100) / 100
      };
    })
    .sort((a, b) => {
      if (a.anio !== b.anio) return b.anio - a.anio;
      return b.mes.localeCompare(a.mes);
    });

  return result;
};

export const getTotalEarnings = async (): Promise<number> => {
  const { data, error } = await supabase
    .from('alquiler')
    .select('valor_total')
    .not('valor_total', 'is', null);

  if (error) throw error;

  const total = data.reduce((sum, alquiler) => sum + Number(alquiler.valor_total || 0), 0);
  return Math.round(total * 100) / 100;
};

export const getRentedBikesWithLocation = async () => {
  const { data, error } = await supabase
    .from('alquiler')
    .select('*, bicicleta(*), usuario(*)')
    .is('fecha_fin', null);

  if (error) throw error;
  return data;
};