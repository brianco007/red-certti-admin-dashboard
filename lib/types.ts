export interface Usuario {
  id: number;
  identificacion: string;
  nombre: string;
  email: string;
  rol: "ADMIN" | "USER";
  foto?: string | null;
  telefono?: string | null;
  cargo?: string | null;
}

export interface Registro {
  id: number;
  fecha: string;
  horaEntrada: string;
  horaSalida?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  precisionMetros?: number | null;
  latitudCheckin?: number | null;
  longitudCheckin?: number | null;
  precisionMetrosCheckin?: number | null;
  reporte?: string | null;
  picture?: string | null;
  identificacion: string;
  nombre?: string | null;
  foto?: string | null;
  telefono?: string | null;
  horasTrabajadas?: number | null;
  minutosTrabajados?: number | null;
  ubicacionEntrada?: string | null;
  ubicacionSalida?: string | null;
}

export interface JwtPayload {
  rol: "ADMIN" | "USER";
  foto?: string;
  nombre: string;
  exp: number;
  sub?: string;
}

export interface GeolocalizarResultado {
  estado: string;
  latitud?: number;
  longitud?: number;
  precisionMetros?: number;
  ubicacion?: string;
}

export interface HistorialGeolocalizacion {
  id: number;
  estado: "PENDIENTE" | "EXPIRADA" | "RESPONDIDA";
  adminId: number;
  adminNombre: string;
  adminIdentificacion: string;
  empleadoId: number;
  empleadoNombre: string;
  empleadoIdentificacion: string;
  latitud?: number | null;
  longitud?: number | null;
  precisionMetros?: number | null;
  ubicacion?: string | null;
  fechaSolicitud: string;
  fechaRespuesta?: string | null;
  mensajeError?: string | null;
}
