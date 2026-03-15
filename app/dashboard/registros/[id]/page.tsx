"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { getRegistros } from "@/lib/api";
import { formatTime, formatDate, formatDuration } from "@/lib/utils";
import type { Registro } from "@/lib/types";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Camera,
  FileText,
  Loader2,
  Crosshair,
  User,
} from "lucide-react";

const mapContainerStyle = { width: "100%", height: "500px", borderRadius: "12px" };

export default function RegistroDetallePage() {
  const { id } = useParams();
  const router = useRouter();
  const [registro, setRegistro] = useState<Registro | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageExpanded, setImageExpanded] = useState(false);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  useEffect(() => {
    async function load() {
      try {
        const data = await getRegistros();
        const list: Registro[] = Array.isArray(data) ? data : [];
        const found = list.find((r) => r.id === Number(id));
        setRegistro(found || null);
      } catch {
        // Error handled
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={40} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!registro) {
    return (
      <div className="py-20 text-center">
        <p className="text-text-secondary">Registro no encontrado</p>
        <button onClick={() => router.back()} className="mt-4 text-primary hover:underline cursor-pointer">
          Volver
        </button>
      </div>
    );
  }

  const hasCheckin = registro.latitudCheckin != null && registro.longitudCheckin != null;
  const hasCheckout = registro.latitud != null && registro.longitud != null;
  const showMap = hasCheckin || hasCheckout;

  const center = hasCheckin
    ? { lat: registro.latitudCheckin!, lng: registro.longitudCheckin! }
    : hasCheckout
    ? { lat: registro.latitud!, lng: registro.longitud! }
    : { lat: 4.6, lng: -74.08 };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-2 text-sm text-text-secondary hover:text-primary transition cursor-pointer"
      >
        <ArrowLeft size={16} />
        Volver a registros
      </button>

      {/* Header card */}
      <div className="mb-4 rounded-xl bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {registro.foto ? (
            <Image
              src={registro.foto}
              alt={registro.nombre || ""}
              width={64}
              height={64}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-white">
              <User size={32} />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-text-primary">{registro.nombre || "Sin nombre"}</h1>
            <p className="text-sm text-text-secondary">ID: {registro.identificacion}</p>
            <p className="text-sm text-text-hint">{formatDate(registro.fecha)}</p>
          </div>
        </div>
      </div>

      {/* Time info */}
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-sm text-text-secondary">
            <Clock size={16} className="text-success" />
            Entrada
          </div>
          <p className="text-lg font-semibold text-text-primary">{formatTime(registro.horaEntrada)}</p>
        </div>
        <div className="rounded-xl bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-sm text-text-secondary">
            <Clock size={16} className="text-error" />
            Salida
          </div>
          <p className="text-lg font-semibold text-text-primary">
            {registro.horaSalida ? formatTime(registro.horaSalida) : (
              <span className="rounded-full bg-accent-bg px-3 py-1 text-sm font-medium text-accent">En turno</span>
            )}
          </p>
        </div>
        <div className="rounded-xl bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-sm text-text-secondary">
            <Clock size={16} className="text-primary" />
            Duración
          </div>
          <p className="text-lg font-semibold text-text-primary">
            {formatDuration(registro.minutosTrabajados)}
          </p>
        </div>
      </div>

      {/* Map */}
      {showMap && (
        <div className="mb-4 rounded-xl bg-surface p-4 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-text-primary">
            <MapPin size={18} className="text-accent" />
            Ubicación
          </h2>
          {isLoaded ? (
            <GoogleMap mapContainerStyle={mapContainerStyle} center={center} zoom={18}>
              {hasCheckin && (
                <Marker
                  position={{ lat: registro.latitudCheckin!, lng: registro.longitudCheckin! }}
                  // label={{ text: "Entrada", color: "#fff", fontSize: "11px" }}
                  icon={{
                    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
                        <path fill="#19ec0e" stroke="#fff" stroke-width="2"
                          d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
                        <circle cx="12" cy="9" r="3" fill="#fff"/>
                      </svg>
                    `),
                    scaledSize: new google.maps.Size(40, 40)
                  }}
                />
              )}
              {hasCheckout && (
                <Marker
                  position={{ lat: registro.latitud!, lng: registro.longitud! }}
                  // label={{ text: "Salida", color: "#000", fontSize: "11px",  }}
                  icon={{
                    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
                      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
                        <path fill="#d32020" stroke="#fff" stroke-width="2"
                          d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z"/>
                        <circle cx="12" cy="9" r="3" fill="#fff"/>
                      </svg>
                    `),
                    scaledSize: new google.maps.Size(40, 40)
                  }}
                />
              )}
            </GoogleMap>
          ) : (
            <div className="flex h-[300px] items-center justify-center rounded-xl bg-surface-variant">
              <p className="text-sm text-text-hint">Cargando mapa...</p>
            </div>
          )}

          <div className="mt-3 space-y-2 text-sm">
            {registro.ubicacionEntrada && (
              <div className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-success" />
                <div>
                  <span className="font-medium text-text-primary">Entrada:</span>{" "}
                  <span className="text-text-secondary">{registro.ubicacionEntrada}</span>
                </div>
              </div>
            )}
            {registro.ubicacionSalida && (
              <div className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-error" />
                <div>
                  <span className="font-medium text-text-primary">Salida:</span>{" "}
                  <span className="text-text-secondary">{registro.ubicacionSalida}</span>
                </div>
              </div>
            )}
            {registro.precisionMetrosCheckin != null && (
              <div className="flex items-center gap-2 text-text-hint">
                <Crosshair size={14} />
                Precisión entrada: {registro.precisionMetrosCheckin.toFixed(1)}m
              </div>
            )}
            {registro.precisionMetros != null && (
              <div className="flex items-center gap-2 text-text-hint">
                <Crosshair size={14} />
                Precisión salida: {registro.precisionMetros.toFixed(1)}m
              </div>
            )}
          </div>
        </div>
      )}

      {/* Evidence photo */}
      {registro.picture && (
        <div className="mb-4 rounded-xl bg-surface p-4 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-text-primary">
            <Camera size={18} className="text-accent" />
            Foto de Evidencia
          </h2>
          <Image
            src={registro.picture}
            alt="Evidencia"
            width={400}
            height={300}
            className="cursor-pointer rounded-lg object-cover transition hover:opacity-90"
            onClick={() => setImageExpanded(true)}
          />
        </div>
      )}

      {/* Report */}
      {registro.reporte && (
        <div className="mb-4 rounded-xl bg-surface p-4 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-text-primary">
            <FileText size={18} className="text-accent" />
            Reporte de Salida
          </h2>
          <p className="rounded-lg bg-surface-variant p-3 text-sm text-text-secondary">
            {registro.reporte}
          </p>
        </div>
      )}

      {/* Image expanded modal */}
      {imageExpanded && registro.picture && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setImageExpanded(false)}
        >
          <Image
            src={registro.picture}
            alt="Evidencia"
            width={800}
            height={600}
            className="max-h-[90vh] rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
