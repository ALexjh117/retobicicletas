import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { RealtimeChannel } from '@supabase/supabase-js';

export const useRealtimeBikes = (onUpdate: () => void) => {
  useEffect(() => {
    const channel: RealtimeChannel = supabase
      .channel('bicicleta-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'bicicleta' }, 
        onUpdate
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onUpdate]);
};

export const useRealtimeRentals = (onUpdate: () => void) => {
  useEffect(() => {
    const channel: RealtimeChannel = supabase
      .channel('alquiler-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'alquiler' }, 
        onUpdate
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onUpdate]);
};

export const useRealtimeRoutes = (onUpdate: () => void) => {
  useEffect(() => {
    const channel: RealtimeChannel = supabase
      .channel('rutas-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'rutas' }, 
        onUpdate
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onUpdate]);
};

export const useRealtimeEvents = (onUpdate: () => void) => {
  useEffect(() => {
    const channel: RealtimeChannel = supabase
      .channel('eventos-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'eventos' }, 
        onUpdate
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onUpdate]);
};