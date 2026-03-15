"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { jwtDecode } from "jwt-decode";
import type { JwtPayload } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { LogIn, Shield, Loader2 } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
  const [identificacion, setIdentificacion] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { checkAuth } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identificacion.trim()) {
      setError("Ingresa tu número de identificación");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const token = await login(identificacion.trim());
      const decoded = jwtDecode<JwtPayload>(token);
      if (decoded.rol !== "ADMIN") {
        setError("Solo administradores pueden acceder al dashboard");
        localStorage.removeItem("token");
        setLoading(false);
        return;
      }
      checkAuth();
      router.push("/dashboard/registros");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-40 w-40 items-center justify-center rounded-full">
            <Image src="/logo-verifika.webp" alt="Verifika logo" width={160} height={160} className="w-auto h-auto" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">Verifika</h1>
          <p className="mt-1 text-sm text-text-secondary">Panel de Administración</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl bg-surface p-8 shadow-lg">
          <label className="mb-2 block text-sm font-medium text-text-secondary">
            Número de identificación
          </label>
          <input
            type="text"
            value={identificacion}
            onChange={(e) => setIdentificacion(e.target.value)}
            placeholder="Ingresa tu identificación"
            className="mb-4 w-full rounded-lg border border-border bg-surface px-4 py-3 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            autoFocus
          />

          {error && (
            <div className="mb-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-medium text-white transition hover:bg-primary-dark disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <LogIn size={20} />
            )}
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>
      </div>
    </div>
  );
}
