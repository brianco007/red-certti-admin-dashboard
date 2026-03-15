"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getRegistros, filtrarRegistros, exportarPDF, exportarExcel } from "@/lib/api";
import { formatTime, formatDate, formatDuration } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import type { Registro } from "@/lib/types";
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  MapPin,
  Phone,
  Clock,
  ChevronDown,
  ChevronUp,
  X,
  FileText,
  FileSpreadsheet,
  Loader2,
  User,
  ClipboardList,
} from "lucide-react";

export default function RegistrosPage() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [filterNombre, setFilterNombre] = useState("");
  const [filterFecha, setFilterFecha] = useState("");
  const [filterIdentificacion, setFilterIdentificacion] = useState("");
  const [expandedReport, setExpandedReport] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const fetchRegistros = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getRegistros();
      const sorted = (Array.isArray(data) ? data : []).sort(
        (a: Registro, b: Registro) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
      );
      setRegistros(sorted);
    } catch {
      showToast("Error al cargar registros", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchRegistros();
  }, [fetchRegistros]);

  const handleFilter = async () => {
    const filtros: Record<string, string> = {};
    if (filterFecha) filtros.fecha = filterFecha;
    if (filterIdentificacion) filtros.identificacion = filterIdentificacion;
    if (filterNombre) filtros.nombres = filterNombre;

    if (Object.keys(filtros).length === 0) {
      fetchRegistros();
      return;
    }

    setLoading(true);
    try {
      const data = await filtrarRegistros(filtros);
      const sorted = (Array.isArray(data) ? data : []).sort(
        (a: Registro, b: Registro) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
      );
      setRegistros(sorted);
    } catch {
      showToast("Error al filtrar registros", "error");
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilterNombre("");
    setFilterFecha("");
    setFilterIdentificacion("");
    fetchRegistros();
  };

  const handleExport = async (type: "pdf" | "excel", mes: number) => {
    setExporting(true);
    try {
      const blob = type === "pdf" ? await exportarPDF(mes) : await exportarExcel(mes);
      const monthNames = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
      const ext = type === "pdf" ? "pdf" : "xlsx";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Registros_${monthNames[mes]}_2026.${ext}`;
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

  const currentMonth = new Date().getMonth() + 1;
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const monthNames = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Registros de Asistencia</h1>
          <p className="text-sm text-text-secondary">{registros.length} registros encontrados</p>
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
            onClick={fetchRegistros}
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
              <label className="mb-1 block text-xs font-medium text-text-secondary">Buscar por nombre</label>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-hint" />
                <input
                  type="text"
                  value={filterNombre}
                  onChange={(e) => setFilterNombre(e.target.value)}
                  placeholder="Nombre del empleado"
                  className="w-full rounded-lg border border-border py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Identificación</label>
              <input
                type="text"
                value={filterIdentificacion}
                onChange={(e) => setFilterIdentificacion(e.target.value)}
                placeholder="Número de ID"
                className="w-full rounded-lg border border-border py-2 px-3 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Fecha</label>
              <input
                type="date"
                value={filterFecha}
                onChange={(e) => setFilterFecha(e.target.value)}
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
              <h2 className="text-lg font-semibold text-text-primary">Exportar Reportes</h2>
              <button onClick={() => setShowExport(false)}>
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

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <Loader2 size={40} className="animate-spin text-primary" />
          <p className="text-sm text-text-secondary">Cargando registros...</p>
        </div>
      ) : registros.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <ClipboardList size={48} className="text-text-hint" />
          <p className="text-text-secondary">No hay registros para mostrar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {registros.map((reg) => (
            <div
              key={reg.id}
              className="cursor-pointer rounded-xl bg-surface p-4 shadow-sm transition hover:shadow-md"
              onClick={() => router.push(`/dashboard/registros/${reg.id}`)}
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="shrink-0">
                  {reg.foto ? (
                    <Image
                      src={reg.foto}
                      alt={reg.nombre || ""}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-white">
                      <User size={24} />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-text-primary">{reg.nombre || "Sin nombre"}</h3>
                    {reg.telefono && (
                      <a
                        href={`tel:${reg.telefono}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary hover:bg-primary/20"
                      >
                        <Phone size={10} />
                        {reg.telefono}
                      </a>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-secondary">
                    <span>{formatDate(reg.fecha)}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} className="text-success" />
                      {formatTime(reg.horaEntrada)}
                    </span>
                    {reg.horaSalida ? (
                      <span className="flex items-center gap-1">
                        <Clock size={14} className="text-error" />
                        {formatTime(reg.horaSalida)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-accent-bg px-2 py-0.5 text-xs font-medium text-accent">
                        En turno
                      </span>
                    )}
                    {reg.minutosTrabajados != null && (
                      <span className="font-medium text-primary">{formatDuration(reg.minutosTrabajados)}</span>
                    )}
                    {(reg.latitudCheckin || reg.latitud) && (
                      <span className="flex items-center gap-1 text-accent">
                        <MapPin size={14} />
                      </span>
                    )}
                  </div>

                  {/* Expandable report */}
                  {reg.reporte && (
                    <div className="mt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedReport(expandedReport === reg.id ? null : reg.id);
                        }}
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Reporte
                        {expandedReport === reg.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                      {expandedReport === reg.id && (
                        <p className="mt-1 rounded-lg bg-surface-variant p-2 text-sm text-text-secondary">
                          {reg.reporte}
                        </p>
                      )}
                    </div>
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
