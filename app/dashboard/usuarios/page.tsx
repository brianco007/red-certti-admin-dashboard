"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getUsuarios } from "@/lib/api";
import { useToast } from "@/components/Toast";
import type { Usuario } from "@/lib/types";
import GeolocalizarModal from "@/components/GeolocalizarModal";
import {
  Plus,
  RefreshCw,
  Search,
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Edit,
  Eye,
  Loader2,
  Users,
  X,
} from "lucide-react";

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [geoUser, setGeoUser] = useState<Usuario | null>(null);
  const router = useRouter();
  const { showToast } = useToast();

  const fetchUsuarios = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch {
      showToast("Error al cargar usuarios", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const filteredUsers = usuarios.filter((u) =>
    u.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.identificacion.includes(searchQuery) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Usuarios</h1>
          <p className="text-sm text-text-secondary">{usuarios.length} usuarios registrados</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchUsuarios}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-variant"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={() => router.push("/dashboard/usuarios/crear")}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
          >
            <Plus size={16} />
            Nuevo Usuario
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-hint" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar por nombre, identificación o email..."
          className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <Loader2 size={40} className="animate-spin text-primary" />
          <p className="text-sm text-text-secondary">Cargando usuarios...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <Users size={48} className="text-text-hint" />
          <p className="text-text-secondary">No hay usuarios para mostrar</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((user) => (
            <div key={user.id} className="rounded-xl bg-surface p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                {user.foto ? (
                  <Image
                    src={user.foto}
                    alt={user.nombre}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-white">
                    <User size={24} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-text-primary">{user.nombre}</h3>
                  <p className="text-xs text-text-hint">ID: {user.identificacion}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    user.rol === "ADMIN" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                  }`}
                >
                  {user.rol}
                </span>
              </div>

              <div className="space-y-1 text-sm text-text-secondary">
                {user.email && (
                  <p className="flex items-center gap-2 truncate">
                    <Mail size={14} className="text-text-hint shrink-0" />
                    {user.email}
                  </p>
                )}
                {user.cargo && (
                  <p className="flex items-center gap-2">
                    <Briefcase size={14} className="text-text-hint shrink-0" />
                    {user.cargo}
                  </p>
                )}
                {user.telefono && (
                  <p className="flex items-center gap-2">
                    <Phone size={14} className="text-text-hint shrink-0" />
                    {String(user.telefono)}
                  </p>
                )}
              </div>

              <div className="mt-3 flex gap-2 border-t border-divider pt-3">
                <button
                  onClick={() => setSelectedUser(user)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-variant cursor-pointer"
                >
                  <Eye size={14} /> Ver
                </button>
                <button
                  onClick={() => router.push(`/dashboard/usuarios/${user.id}/editar`)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-1.5 text-xs font-medium text-primary hover:bg-primary/5 cursor-pointer"
                >
                  <Edit size={14} /> Editar
                </button>
                <button
                  onClick={() => setGeoUser(user)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-1.5 text-xs font-medium text-accent hover:bg-accent-bg cursor-pointer"
                >
                  <MapPin size={14} /> Ubicar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* User detail modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-text-primary">Detalle del Usuario</h2>
              <button onClick={() => setSelectedUser(null)}>
                <X size={20} className="text-text-secondary" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-3 mb-4">
              {selectedUser.foto ? (
                <Image
                  src={selectedUser.foto}
                  alt={selectedUser.nombre}
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-light text-white">
                  <User size={40} />
                </div>
              )}
              <h3 className="text-xl font-bold text-text-primary">{selectedUser.nombre}</h3>
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  selectedUser.rol === "ADMIN" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"
                }`}
              >
                {selectedUser.rol}
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between border-b border-divider py-2">
                <span className="text-text-hint">Identificación</span>
                <span className="font-medium text-text-primary">{selectedUser.identificacion}</span>
              </div>
              <div className="flex justify-between border-b border-divider py-2">
                <span className="text-text-hint">Email</span>
                <span className="font-medium text-text-primary">{selectedUser.email}</span>
              </div>
              {selectedUser.cargo && (
                <div className="flex justify-between border-b border-divider py-2">
                  <span className="text-text-hint">Cargo</span>
                  <span className="font-medium text-text-primary">{selectedUser.cargo}</span>
                </div>
              )}
              {selectedUser.telefono && (
                <div className="flex justify-between py-2">
                  <span className="text-text-hint">Teléfono</span>
                  <span className="font-medium text-text-primary">{String(selectedUser.telefono)}</span>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setSelectedUser(null);
                router.push(`/dashboard/usuarios/${selectedUser.id}/editar`);
              }}
              className="mt-4 w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-white hover:bg-primary-dark"
            >
              Editar Usuario
            </button>
          </div>
        </div>
      )}

      {/* Geolocalizar modal */}
      {geoUser && (
        <GeolocalizarModal user={geoUser} onClose={() => setGeoUser(null)} />
      )}
    </div>
  );
}
