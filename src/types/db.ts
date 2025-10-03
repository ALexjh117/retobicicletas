// Tipos de base de datos para SENA Bici
export interface Usuario {
  id: string;
  nombre: string | null;
  rol: 'administrador' | 'usuario';
  estrato: number | null;
}

export interface Bicicleta {
  id: string;
  marca: string | null;
  color: string | null;
  estado: 'disponible' | 'no_disponible';
  precio_alquiler: number | null;
  imagen_url: string | null;
}

export interface Regional {
  id: string;
  nombre: string | null;
  direccion: string | null;
  telefono: string | null;
}

export interface Evento {
  id: string;
  regional_id: string | null;
  titulo: string | null;
  descripcion: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  regional?: Regional;
}

export interface Ruta {
  id: string;
  bicicleta_id: string | null;
  evento_id: string | null;
  latitud: number | null;
  longitud: number | null;
  bicicleta?: Bicicleta;
  evento?: Evento;
}

export interface EventoXUsuario {
  id: string;
  evento_id: string | null;
  usuario_id: string | null;
  evento?: Evento;
}

export interface Alquiler {
  id: string;
  usuario_id: string | null;
  bicicleta_id: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  precio_base: number | null;
  valor_total: number | null;
  bicicleta?: Bicicleta;
  usuario?: Usuario;
}

export interface AlquilerActivo extends Alquiler {
  bicicleta: Bicicleta;
}

export interface GananciasMensuales {
  mes: string;
  anio: number;
  total: number;
}

// Tipos de base de datos - exports adicionales por compatibilidad
export type { Usuario as UsuarioType };
export type { Bicicleta as BicicletaType };
export type { Regional as RegionalType };
export type { Evento as EventoType };
export type { Ruta as RutaType };
export type { EventoXUsuario as EventoXUsuarioType };
export type { Alquiler as AlquilerType };
export type { AlquilerActivo as AlquilerActivoType };
export type { GananciasMensuales as GananciasMensualesType };