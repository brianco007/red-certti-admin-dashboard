"use client";

import { useEffect, useState, useCallback } from "react";
import {
  getHistorialGeolocalizaciones,
  exportarLocalizacionesPDF,
  exportarLocalizacionesExcel,
} from "@/lib/api";
import { useToast } from "@/components/Toast";
import type { HistorialGeolocalizacion } from "@/lib/types";
import {
  MapPin,
  Filter,
  RefreshCw,
  X,
  Loader2,
  User,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Timer,
  Search,
  Download,
  FileText,
  FileSpreadsheet,
} from "lucide-react";

type Filtros = { fechaInicio?: string; fechaFin?: string; busqueda?: string };

const monthNames = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

export default function LocalizacionesPage() {
  const [historial, setHistorial] = useState<HistorialGeolocalizacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<Filtros>({});
  const [filterBusqueda, setFilterBusqueda] = useState("");
  const [filterFechaInicio, setFilterFechaInicio] = useState("");
  const [filterFechaFin, setFilterFechaFin] = useState("");
  const { showToast } = useToast();

  const currentMonth = new Date().getMonth() + 1;
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;

  const fetchHistorial = useCallback(
    async (filtros: Filtros = {}) => {
      setLoading(true);
      try {
        const data = await getHistorialGeolocalizaciones(filtros);
        setHistorial(Array.isArray(data) ? data : []);
      } catch {
        showToast("Error al cargar historial de geolocalizaciones", "error");
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchHistorial();
  }, [fetchHistorial]);

  const handleFilter = () => {
    const filtros: Filtros = {};
    if (filterFechaInicio) filtros.fechaInicio = filterFechaInicio;
    if (filterFechaFin) filtros.fechaFin = filterFechaFin;
    if (filterBusqueda) filtros.busqueda = filterBusqueda;
    setAppliedFilters(filtros);
    fetchHistorial(filtros);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilterBusqueda("");
    setFilterFechaInicio("");
    setFilterFechaFin("");
    setAppliedFilters({});
    fetchHistorial({});
    setShowFilters(false);
  };

  const handleExport = async (type: "pdf" | "excel", mes: number) => {
    setExporting(true);
    try {
      const blob =
        type === "pdf"
          ? await exportarLocalizacionesPDF(mes)
          : await exportarLocalizacionesExcel(mes);
      const ext = type === "pdf" ? "pdf" : "xlsx";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Localizaciones_${monthNames[mes]}_2026.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Archivo ${ext.toUpperCase()} descargado`, "success");
      setShowExport(false);
    } catch {
      showToast("Error al exportar", "error");
    } finally {
      setExporting(false);
    }
  };

  const formatDateTime = (iso: string | null | undefined) => {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return d.toLocaleString("es-CO", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return iso;
    }
  };

  const estadoBadge = (estado: string) => {
    if (estado === "RESPONDIDA")
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
          <CheckCircle2 size={11} /> Respondida
        </span>
      );
    if (estado === "PENDIENTE")
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
          <Timer size={11} /> Pendiente
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-error/10 px-2 py-0.5 text-xs font-medium text-error">
        <AlertCircle size={11} /> Expirada
      </span>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Historial de Localizaciones</h1>
          <p className="text-sm text-text-secondary">{historial.length} registros encontrados</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-variant cursor-pointer"
            title="Mostrar filtros"
          >
            <Filter size={16} />
            Filtros
          </button>
          <button
            onClick={() => setShowExport(!showExport)}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-variant cursor-pointer"
            title="PDF / Excel"
          >
            <Download size={16} />
            Exportar
          </button>
          <button
            onClick={() => fetchHistorial(appliedFilters)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-dark cursor-pointer"
            title="Refrescar"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-4 rounded-xl bg-surface p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Buscar empleado</label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-hint" />
                <input
                  type="text"
                  value={filterBusqueda}
                  onChange={(e) => setFilterBusqueda(e.target.value)}
                  placeholder="Nombre o identificación"
                  className="w-full rounded-lg border border-border py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Fecha inicio</label>
              <input
                type="date"
                value={filterFechaInicio}
                onChange={(e) => setFilterFechaInicio(e.target.value)}
                className="w-full rounded-lg border border-border py-2 px-3 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Fecha fin</label>
              <input
                type="date"
                value={filterFechaFin}
                onChange={(e) => setFilterFechaFin(e.target.value)}
                className="w-full rounded-lg border border-border py-2 px-3 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleFilter}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark cursor-pointer"
            >
              Aplicar filtros
            </button>
            <button
              onClick={clearFilters}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-variant cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="mx-4 w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">Exportar Localizaciones</h2>
              <button onClick={() => setShowExport(false)} className="cursor-pointer">
                <X size={20} className="text-text-secondary" />
              </button>
            </div>
            {exporting ? (
              <div className="flex flex-col items-center gap-3 py-8">
                <Loader2 size={32} className="animate-spin text-primary" />
                <p className="text-sm text-text-secondary">Generando archivo...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[currentMonth, prevMonth].map((mes) => (
                  <div key={mes} className="rounded-lg border border-border p-4">
                    <p className="mb-2 font-medium text-text-primary">{monthNames[mes]} 2026</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleExport("pdf", mes)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-error/10 px-3 py-2 text-sm font-medium text-error hover:bg-error/20 cursor-pointer"
                      >
                        <FileText size={16} />
                        PDF
                      </button>
                      <button
                        onClick={() => handleExport("excel", mes)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm font-medium text-success hover:bg-success/20 cursor-pointer"
                      >
                        <FileSpreadsheet size={16} />
                        Excel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading / Empty / List */}
      {loading ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <Loader2 size={40} className="animate-spin text-primary" />
          <p className="text-sm text-text-secondary">Cargando localizaciones...</p>
        </div>
      ) : historial.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <MapPin size={48} className="text-text-hint" />
          <p className="text-text-secondary">No hay localizaciones para mostrar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {historial.map((item) => (
            <div key={item.id} className="rounded-xl bg-surface p-4 shadow-sm">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-light text-white">
                  <User size={24} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-text-primary">{item.empleadoNombre}</h3>
                    <span className="text-xs text-text-hint">ID: {item.empleadoIdentificacion}</span>
                    {estadoBadge(item.estado)}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-secondary">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {formatDateTime(item.fechaSolicitud)}
                    </span>
                    {item.fechaRespuesta && (
                      <span className="flex items-center gap-1 text-success">
                        <CheckCircle2 size={14} />
                        {formatDateTime(item.fechaRespuesta)}
                      </span>
                    )}
                  </div>

                  {item.ubicacion && (
                    <div className="mt-2 flex items-start gap-1 text-sm text-accent">
                      <MapPin size={14} className="mt-0.5 shrink-0" />
                      <span>{item.ubicacion}</span>
                    </div>
                  )}

                  {item.latitud != null && item.longitud != null && (
                    <p className="mt-1 text-xs text-text-hint">
                      {item.latitud.toFixed(7)}, {item.longitud.toFixed(7)}
                      {item.precisionMetros != null && ` · ±${Math.round(item.precisionMetros)}m`}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-text-hint">
                    Solicitado por:{" "}
                    <span className="font-medium text-text-secondary">{item.adminNombre}</span>
                  </p>

                  {item.mensajeError && (
                    <p className="mt-1 rounded-lg bg-error/5 px-2 py-1 text-xs text-error">
                      {item.mensajeError}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
