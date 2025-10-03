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

export const joinEvent = async (eventId: string) => {
  console.log(" eventId recibido en joinEvent:", eventId);

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Usuario no autenticado");

  // Verificar que el evento exista
  const { data: evento, error: eventoError } = await supabase
    .from("eventos")
    .select("id, titulo")
    .eq("id", eventId)
    .maybeSingle();

  if (eventoError) throw eventoError;

  if (!evento) {
    // Si no existe, listar eventos disponibles
    const { data: allEvents, error: allError } = await supabase
      .from("eventos")
      .select("id, titulo");
    
    if (allError) throw allError;

    console.error(" El evento no existe. Eventos disponibles:", allEvents);
    throw new Error(
      `El evento no existe. Aquí están los eventos disponibles: ${allEvents?.map(e => `${e.titulo} (ID: ${e.id})`).join(", ")}`
    );
  }

  // Verificar que el usuario exista en `usuarios`
  const { data: usuario, error: usuarioError } = await supabase
    .from("usuarios")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (usuarioError) throw usuarioError;
  if (!usuario) throw new Error("El usuario no existe en la tabla `usuarios`");

  // Verificar si ya está inscrito
  const { data: existing, error: existingError } = await supabase
    .from("eventoxusuario")
    .select("id")
    .eq("usuario_id", user.id)
    .eq("evento_id", eventId)
    .maybeSingle();

  if (existingError) throw existingError;
  if (existing) throw new Error("Ya estás inscrito en este evento");

  // Insertar
  const { data, error } = await supabase
    .from("eventoxusuario")
    .insert([{ usuario_id: user.id, evento_id: eventId }])
    .select()
    .single();

  if (error) throw error;

  console.log(" Inscripción exitosa:", data);
  return data;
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

export const isUserJoined = async (eventId: string) => {
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('eventoxusuario')
    .select('id')
    .eq('usuario_id', user?.id)
    .eq('evento_id', eventId)
    .maybeSingle(); // 🔥

  if (error) throw error;
  return !!data;
};
