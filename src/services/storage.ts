import { supabase } from './supabaseClient';

export const uploadBicicletaImage = async (file: File, bikeId: string) => {
  // Asignamos un nombre único con el id de la bici
  const fileExt = file.name.split('.').pop();
  const fileName = `${bikeId}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('bicicletas')  // <- nombre del bucket
    .upload(filePath, file, { upsert: true });

  if (error) throw error;

  // Generamos URL pública
  const { publicUrl, error: urlError } = supabase
    .storage
    .from('bicicletas')
    .getPublicUrl(filePath);

  if (urlError) throw urlError;

  return publicUrl;
};
