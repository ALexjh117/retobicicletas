import { supabase } from './supabaseClient';
import { Evento, EventoXUsuario } from '../types/db';

export const getEvents = async () => {
  const { data, error } = await supabase
    .from('eventos')
    .select('*, regional(*)')
    .order('fecha_inicio', { ascending: false });

  if (error) throw error;
  return data as Evento[];
};

export const getUpcomingEvents = async () => {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('eventos')
    .select('*, regional(*)')
    .gte('fecha_fin', now)
    .order('fecha_inicio', { ascending: true });

  if (error) throw error;
  return data as Evento[];
};

export const createEvent = async (evento: Omit<Evento, 'id'>) => {
  const { data, error } = await supabase
    .from('eventos')
    .insert([evento])
    .select('*, regional(*)')
    .single();

  if (error) throw error;
  return data as Evento;
};

export const updateEvent = async (id: string, updates: Partial<Evento>) => {
  const { data, error } = await supabase
    .from('eventos')
    .update(updates)
    .eq('id', id)
    .select('*, regional(*)')
    .single();

  if (error) throw error;
  return data as Evento;
};

export const deleteEvent = async (id: string) => {
  const { error } = await supabase
    .from('eventos')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const joinEvent = async (userId: string, eventId: string) => {
  const { data: existing } = await supabase
    .from('eventoxusuario')
    .select('id')
    .eq('usuario_id', userId)
    .eq('evento_id', eventId)
    .single();

  if (existing) {
    throw new Error('Ya estás inscrito en este evento');
  }

  const { data, error } = await supabase
    .from('eventoxusuario')
    .insert([{ usuario_id: userId, evento_id: eventId }])
    .select()
    .single();

  if (error) throw error;
  return data as EventoXUsuario;
};

export const leaveEvent = async (userId: string, eventId: string) => {
  const { error } = await supabase
    .from('eventoxusuario')
    .delete()
    .eq('usuario_id', userId)
    .eq('evento_id', eventId);

  if (error) throw error;
};

export const getUserEvents = async (userId: string) => {
  const { data, error } = await supabase
    .from('eventoxusuario')
    .select('*, evento(*, regional(*))')
    .eq('usuario_id', userId);

  if (error) throw error;
  return data as EventoXUsuario[];
};

export const isUserJoined = async (userId: string, eventId: string) => {
  const { data } = await supabase
    .from('eventoxusuario')
    .select('id')
    .eq('usuario_id', userId)
    .eq('evento_id', eventId)
    .single();

  return !!data;
};