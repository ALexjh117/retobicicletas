import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { Usuario } from '../types/db';
import { User } from '@supabase/supabase-js';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUsuario(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUsuario(session.user.id);
      } else {
        setUsuario(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUsuario = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setUsuario(data);
    } catch (error) {
      console.error('Error loading usuario:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUp = async (email: string, password: string, nombre: string, estrato: number) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre,
          estrato
        }
      }
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setUsuario(null);
  };

  const updateUsuario = async (updates: Partial<Usuario>) => {
    if (!usuario) return;
    
    const { data, error } = await supabase
      .from('usuarios')
      .update(updates)
      .eq('id', usuario.id)
      .select()
      .single();

    if (error) throw error;
    setUsuario(data);
    return data;
  };

  return {
    user,
    usuario,
    loading,
    signIn,
    signUp,
    signOut,
    updateUsuario,
    isAdmin: usuario?.rol === 'administrador'
  };
};