import { supabase } from './supabaseClient';
import { Alquiler, AlquilerActivo } from '../types/db';
import { updateBikeStatus } from './bikes';

const calcularDescuentoPorEstrato = (estrato: number): number => {
  if (estrato >= 1 && estrato <= 2) return 0.10;
  if (estrato >= 3 && estrato <= 4) return 0.05;
  return 0.00;
};

export const rentBike = async (userId: string, bikeId: string, precioBase: number, estrato: number, lat?:number,lng?:number) => {
  const { data: bike, error: bikeError } = await supabase
    .from('bicicleta')
    .select('estado')
    .eq('id', bikeId)
    .single();

  if (bikeError) throw bikeError;
  if (bike.estado !== 'disponible') throw new Error('La bicicleta no está disponible');

  await updateBikeStatus(bikeId, 'no_disponible');

  const alquiler = {
    usuario_id: userId,
    bicicleta_id: bikeId,
    fecha_inicio: new Date().toISOString(),
    fecha_fin: null,
    precio_base: precioBase,
    valor_total: null,
      ubicacion_inicio_lat: lat ?? null,
    ubicacion_inicio_lng: lng ?? null
  };

  const { data, error } = await supabase
    .from('alquiler')
    .insert([alquiler])
    .select('*, bicicleta(*)')
    .single();

  if (error) {
    await updateBikeStatus(bikeId, 'disponible');
    throw error;
  }

  return data as AlquilerActivo;
};

export const returnBike = async (alquilerId: string, estrato: number) => {
  const { data: alquiler, error: fetchError } = await supabase
    .from('alquiler')
    .select('*, bicicleta(*)')
    .eq('id', alquilerId)
    .single();

  if (fetchError) throw fetchError;
  if (!alquiler) throw new Error('Alquiler no encontrado');

  const descuento = calcularDescuentoPorEstrato(estrato);
  const valorConDescuento = alquiler.precio_base * (1 - descuento);

  const updates = {
    fecha_fin: new Date().toISOString(),
    valor_total: valorConDescuento
  };

  const { data, error: updateError } = await supabase
    .from('alquiler')
    .update(updates)
    .eq('id', alquilerId)
    .select()
    .single();

  if (updateError) throw updateError;

  await updateBikeStatus(alquiler.bicicleta_id, 'disponible');

  return data as Alquiler;
};

export const getActiveRental = async (userId: string) => {
  const { data, error } = await supabase
    .from('alquiler')
    .select('*, bicicleta(*)')
    .eq('usuario_id', userId)
    .is('fecha_fin', null)
    .order('fecha_inicio', { ascending: false }) // toma el más reciente
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getUserRentals = async (userId: string) => {
  const { data, error } = await supabase
    .from('alquiler')
    .select('*, bicicleta(*)')
    .eq('usuario_id', userId)
    .order('fecha_inicio', { ascending: false });

  if (error) throw error;
  return data as Alquiler[];
};

export const getAllRentals = async () => {
  const { data, error } = await supabase
    .from('alquiler')
    .select('*, bicicleta(*), usuarios(*)') // 🔥 fix usuarios
    .order('fecha_inicio', { ascending: false });

  if (error) throw error;
  return data as Alquiler[];
};
