"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { getUsuario, editarUsuario, uploadToCloudinary } from "@/lib/api";
import { useToast } from "@/components/Toast";
import type { Usuario } from "@/lib/types";
import { ArrowLeft, Camera, Loader2, User } from "lucide-react";

export default function EditarUsuarioPage() {
  const { id } = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [originalFoto, setOriginalFoto] = useState<string | null>(null);
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    cargo: "",
    rol: "USER" as "ADMIN" | "USER",
  });

  useEffect(() => {
    async function load() {
      try {
        const user: Usuario = await getUsuario(Number(id));
        setForm({
          nombre: user.nombre || "",
          email: user.email || "",
          telefono: user.telefono ? String(user.telefono) : "",
          cargo: user.cargo || "",
          rol: user.rol,
        });
        if (user.foto) {
          setPhotoPreview(user.foto);
          setOriginalFoto(user.foto);
        }
      } catch {
        showToast("Error al cargar usuario", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, showToast]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre || !form.email) {
      showToast("Completa los campos requeridos", "error");
      return;
    }
    setSaving(true);
    try {
      let foto: string | undefined;
      if (photoFile) {
        foto = await uploadToCloudinary(photoFile);
      }

      const data: Record<string, unknown> = {
        nombre: form.nombre,
        email: form.email,
        rol: form.rol,
      };
      if (foto) data.foto = foto;
      else if (originalFoto) data.foto = originalFoto;
      if (form.telefono) data.telefono = form.telefono;
      if (form.cargo) data.cargo = form.cargo;

      await editarUsuario(Number(id), data);
      showToast("Usuario actualizado exitosamente", "success");
      router.push("/dashboard/usuarios");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error al editar usuario", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={40} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-2 text-sm text-text-secondary hover:text-primary cursor-pointer"
      >
        <ArrowLeft size={16} />
        Volver a usuarios
      </button>

      <div className="rounded-xl bg-surface p-6 shadow-sm">
        <h1 className="mb-6 text-xl font-bold text-text-primary">Editar Usuario</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Photo */}
          <div className="flex flex-col items-center gap-3">
            <label className="relative cursor-pointer group">
              {photoPreview ? (
                <Image
                  src={photoPreview}
                  alt="Preview"
                  width={96}
                  height={96}
                  className="h-24 w-24 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-surface-variant">
                  <User size={40} className="text-text-hint" />
                </div>
              )}
              <div className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow group-hover:bg-primary-dark">
                <Camera size={14} />
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
            <p className="text-xs text-text-hint">Click para cambiar foto</p>
          </div>

          {/* Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-text-secondary">
                Nombre completo <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-secondary">
                Email <span className="text-error">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-secondary">Teléfono</label>
              <input
                type="text"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text-secondary">Cargo</label>
              <input
                type="text"
                value={form.cargo}
                onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-text-secondary">Rol</label>
              <select
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value as "ADMIN" | "USER" })}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary bg-surface"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-medium text-white hover:bg-primary-dark disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 size={20} className="animate-spin" /> : null}
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </form>
      </div>
    </div>
  );
}
