import { supabase } from './supabaseClient';
import { Bicicleta } from '../types/db';

export const getBikes = async () => {
  const { data, error } = await supabase
    .from('bicicleta')
    .select('*')
    .order('marca');
  
  if (error) throw error;
  return data as Bicicleta[];
};

export const getAvailableBikes = async () => {
  const { data, error } = await supabase
    .from('bicicleta')
    .select('*')
    .eq('estado', 'disponible')
    .order('marca');
  
  if (error) throw error;
  return data as Bicicleta[];
};

export const createBike = async (bike: Omit<Bicicleta, 'id'>) => {
  const { data, error } = await supabase
    .from('bicicleta')
    .insert([bike])
    .select()
    .single();
  
  if (error) throw error;
  return data as Bicicleta;
};

export const updateBike = async (id: string, updates: Partial<Bicicleta>) => {
  const { data, error } = await supabase
    .from('bicicleta')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data as Bicicleta;
};

export const deleteBike = async (id: string) => {
  const { error } = await supabase
    .from('bicicleta')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};

export const updateBikeStatus = async (id: string, estado: 'disponible' | 'no_disponible') => {
  return updateBike(id, { estado });
};