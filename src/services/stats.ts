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
      const numeroMes = Number(mes);
      return {
        mes: new Date(Number(anio), numeroMes - 1).toLocaleString('es', { month: 'long', year: 'numeric' }),
        anio: Number(anio),
        numeroMes,
        total: Math.round(total * 100) / 100
      };
    })
    .sort((a, b) => {
      if (a.anio !== b.anio) return b.anio - a.anio;
      return b.numeroMes - a.numeroMes;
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
const { data: rentals, error: rentalsError } = await supabase
  .from('alquiler')
  .select('id, usuario_id, bicicleta_id, fecha_inicio, ubicacion_inicio_lat, ubicacion_inicio_lng')
  .is('fecha_fin', null);


  if (rentalsError) throw rentalsError;
  if (!rentals || rentals.length === 0) return [];

  const bikeIds = rentals.map(r => r.bicicleta_id);
  const { data: bikes, error: bikesError } = await supabase
    .from('bicicleta')
    .select('id, marca, color')
    .in('id', bikeIds);

  if (bikesError) throw bikesError;

  const userIds = rentals.map(r => r.usuario_id);
  const { data: users, error: usersError } = await supabase
    .from('usuarios')
    .select('id, nombre')
    .in('id', userIds);

  if (usersError) throw usersError;

  return rentals.map(rental => {
    const bike = bikes?.find(b => b.id === rental.bicicleta_id);
    const user = users?.find(u => u.id === rental.usuario_id);

    return {
      id: rental.id,
      bicicleta: {
        marca: bike?.marca || 'Desconocida',
        color: bike?.color || 'Desconocido'
      },
      usuario: {
        nombre: user?.nombre || 'Desconocido'
      },
      fecha_inicio: rental.fecha_inicio,
        ubicacion_inicio_lat: rental.ubicacion_inicio_lat,
    ubicacion_inicio_lng: rental.ubicacion_inicio_lng
    };
  });
};
