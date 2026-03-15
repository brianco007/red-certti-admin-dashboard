export function formatTime(utcTime: string | null | undefined): string {
  if (!utcTime) return "—";
  try {
    const [h, m] = utcTime.split(":");
    const today = new Date();
    today.setUTCHours(parseInt(h), parseInt(m), 0, 0);
    return today.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit", hour12: true });
  } catch {
    return utcTime;
  }
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}

export function formatDuration(minutosTrabajados: number | null | undefined): string {
  if (minutosTrabajados == null) return "—";
  const hours = Math.floor(minutosTrabajados / 60);
  const mins = minutosTrabajados % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}
