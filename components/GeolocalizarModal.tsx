"use client";

import { useEffect, useRef, useState } from "react";
import { solicitarGeolocalizacion, obtenerResultadoGeolocalizacion } from "@/lib/api";
import type { Usuario, GeolocalizarResultado } from "@/lib/types";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { X, Loader2, MapPin, Crosshair, RotateCw } from "lucide-react";

interface Props {
  user: Usuario;
  onClose: () => void;
}

type GeoState = "sending" | "waiting" | "success" | "error";

export default function GeolocalizarModal({ user, onClose }: Props) {
  const [state, setState] = useState<GeoState>("sending");
  const [resultado, setResultado] = useState<GeolocalizarResultado | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const abortRef = useRef(false);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  const startGeo = async () => {
    abortRef.current = false;
    setState("sending");
    setErrorMsg("");
    setResultado(null);

    try {
      const { solicitudId } = await solicitarGeolocalizacion(user.id);
      setState("waiting");

      for (let i = 0; i < 60; i++) {
        if (abortRef.current) return;
        await new Promise((r) => setTimeout(r, 3000));
        if (abortRef.current) return;

        const res = await obtenerResultadoGeolocalizacion(solicitudId);
        if (res.estado === "RESPONDIDA") {
          setResultado(res);
          setState("success");
          return;
        }
      }

      setState("error");
      setErrorMsg("Tiempo de espera agotado. El dispositivo no respondió.");
    } catch {
      setState("error");
      setErrorMsg("Error al solicitar geolocalización.");
    }
  };

  useEffect(() => {
    startGeo();
    return () => {
      abortRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-surface p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">
            Geolocalizar — {user.nombre}
          </h2>
          <button onClick={() => { abortRef.current = true; onClose(); }} className="text-text-secondary hover:text-primary cursor-pointer">
            <X size={20} className="text-text-secondary" />
          </button>
        </div>

        {state === "sending" && (
          <div className="flex flex-col items-center gap-3 py-10">
            <Loader2 size={40} className="animate-spin text-primary" />
            <p className="text-sm text-text-secondary">Enviando solicitud al dispositivo...</p>
          </div>
        )}

        {state === "waiting" && (
          <div className="flex flex-col items-center gap-3 py-10">
            <Loader2 size={40} className="animate-spin text-accent" />
            <p className="text-sm text-text-secondary">
              Esperando respuesta del dispositivo de {user.nombre}...
            </p>
          </div>
        )}

        {state === "error" && (
          <div className="flex flex-col items-center gap-4 py-10">
            <MapPin size={40} className="text-error" />
            <p className="text-sm text-text-secondary text-center">{errorMsg}</p>
            <button
              onClick={startGeo}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
            >
              <RotateCw size={16} />
              Reintentar
            </button>
          </div>
        )}

        {state === "success" && resultado && (
          <div>
            {isLoaded && resultado.latitud && resultado.longitud ? (
              <GoogleMap
                mapContainerStyle={{ width: "100%", height: "250px", borderRadius: "12px" }}
                center={{ lat: resultado.latitud, lng: resultado.longitud }}
                zoom={16}
              >
                <Marker
                  position={{ lat: resultado.latitud, lng: resultado.longitud }}
                  icon={{
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: "#0288D1",
                    fillOpacity: 1,
                    strokeColor: "#fff",
                    strokeWeight: 2,
                  }}
                />
              </GoogleMap>
            ) : (
              <div className="flex h-[250px] items-center justify-center rounded-xl bg-surface-variant">
                <p className="text-sm text-text-hint">Mapa no disponible</p>
              </div>
            )}
            <div className="mt-3 space-y-2 text-sm">
              {resultado.ubicacion && (
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-primary" />
                  <span className="text-text-secondary">{resultado.ubicacion}</span>
                </div>
              )}
              {resultado.precisionMetros != null && (
                <div className="flex items-center gap-2 text-text-hint">
                  <Crosshair size={14} />
                  Precisión: {resultado.precisionMetros.toFixed(1)}m
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
