const API_BASE = "https://selfless-love-production-d7ff.up.railway.app";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function setToken(token: string) {
  localStorage.setItem("token", token);
}

function removeToken() {
  localStorage.removeItem("token");
}

async function authFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (res.status === 401) {
    const refreshed = await refreshToken();
    if (refreshed) {
      headers["Authorization"] = `Bearer ${getToken()}`;
      return fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    } else {
      removeToken();
      window.location.href = "/login";
      throw new Error("Sesión expirada");
    }
  }

  return res;
}

async function refreshToken(): Promise<boolean> {
  const token = getToken();
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data.token) {
      setToken(data.token);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function login(identificacion: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identificacion }),
  });
  if (res.status === 404) throw new Error("Usuario no encontrado");
  if (!res.ok) throw new Error("Error de conexión");
  const data = await res.json();
  setToken(data.token);
  return data.token;
}

export function logout() {
  removeToken();
  window.location.href = "/login";
}

export { getToken, setToken, removeToken, refreshToken };

// --- Registros ---

export async function getRegistros() {
  const res = await authFetch("/api/admin/registros");
  if (!res.ok) throw new Error("Error al obtener registros");
  return res.json();
}

export async function filtrarRegistros(filtros: { fecha?: string; identificacion?: string; nombres?: string }) {
  const res = await authFetch("/api/admin/registros/filtrar", {
    method: "POST",
    body: JSON.stringify(filtros),
  });
  if (!res.ok) throw new Error("Error al filtrar registros");
  return res.json();
}

export async function exportarPDF(mes: number): Promise<Blob> {
  const res = await authFetch("/api/admin/exportar/pdf", {
    method: "POST",
    body: JSON.stringify({ mes }),
  });
  if (!res.ok) throw new Error("Error al exportar PDF");
  return res.blob();
}

export async function exportarExcel(mes: number): Promise<Blob> {
  const res = await authFetch("/api/admin/exportar/excel", {
    method: "POST",
    body: JSON.stringify({ mes }),
  });
  if (!res.ok) throw new Error("Error al exportar Excel");
  return res.blob();
}

// --- Usuarios ---

export async function getUsuarios() {
  const res = await authFetch("/api/admin/usuarios");
  if (!res.ok) throw new Error("Error al obtener usuarios");
  return res.json();
}

export async function getUsuario(id: number) {
  const res = await authFetch(`/api/admin/usuarios/${id}`);
  if (!res.ok) throw new Error("Error al obtener usuario");
  return res.json();
}

export async function crearUsuario(data: Record<string, unknown>) {
  const res = await authFetch("/api/usuarios", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || "Error al crear usuario");
  }
  return res.json();
}

export async function editarUsuario(id: number, data: Record<string, unknown>) {
  const res = await authFetch(`/api/admin/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || "Error al editar usuario");
  }
  return res.json();
}

// --- Geolocalización ---

export async function getHistorialGeolocalizaciones(filtros: { fechaInicio?: string; fechaFin?: string; busqueda?: string } = {}) {
  const res = await authFetch("/api/admin/geolocalizaciones/historial", {
    method: "POST",
    body: JSON.stringify(filtros),
  });
  if (!res.ok) throw new Error("Error al obtener historial de geolocalizaciones");
  return res.json();
}

export async function exportarLocalizacionesPDF(mes: number): Promise<Blob> {
  const res = await authFetch("/api/admin/geolocalizaciones/exportar/pdf", {
    method: "POST",
    body: JSON.stringify({ mes }),
  });
  if (!res.ok) throw new Error("Error al exportar PDF de localizaciones");
  return res.blob();
}

export async function exportarLocalizacionesExcel(mes: number): Promise<Blob> {
  const res = await authFetch("/api/admin/geolocalizaciones/exportar/excel", {
    method: "POST",
    body: JSON.stringify({ mes }),
  });
  if (!res.ok) throw new Error("Error al exportar Excel de localizaciones");
  return res.blob();
}

export async function solicitarGeolocalizacion(empleadoId: number): Promise<{ solicitudId: number }> {
  const res = await authFetch(`/api/admin/geolocalizar/${empleadoId}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Error al solicitar geolocalización");
  return res.json();
}

export async function obtenerResultadoGeolocalizacion(solicitudId: number) {
  const res = await authFetch(`/api/admin/geolocalizar/resultado/${solicitudId}`);
  if (!res.ok) throw new Error("Error al obtener resultado");
  return res.json();
}

// --- Cloudinary ---

export async function uploadToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "red-certti-preset");
  formData.append("folder", "red-certti-folder");

  const res = await fetch("https://api.cloudinary.com/v1_1/dpsp2dcns/image/upload", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Error al subir imagen");
  const data = await res.json();
  return data.secure_url;
}
