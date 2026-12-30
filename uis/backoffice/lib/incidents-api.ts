import { categoryLabels, causeLabels, countryLabels, scoreLabels, statusLabels } from "@/lib/incident-labels";
import type { IncidentSummary } from "@/types/incidents";

const messages: Record<number, string> = {
  400: "El archivo está vacío o tiene un formato incorrecto.",
  404: "No hay resultados disponibles para descargar.",
  422: "Selecciona un archivo CSV válido.",
  500: "No se pudo completar el análisis.",
  502: "No se puede conectar con el servicio de análisis.",
};

export class IncidentRequestError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function hasNumbers(value: unknown, keys: string[]): boolean {
  return isRecord(value) && keys.every((key) => isCount(value[key]));
}

function hasMetrics(value: unknown, keys: string[]): boolean {
  return isRecord(value) && keys.every((key) => {
    const metric = value[key];
    return isRecord(metric) && isCount(metric.count) && typeof metric.percentage === "number" &&
      Number.isFinite(metric.percentage) && metric.percentage >= 0 && metric.percentage <= 100;
  });
}

function isSummary(value: unknown): value is IncidentSummary {
  if (!isRecord(value) || !isRecord(value.satisfaction)) return false;
  const satisfaction = value.satisfaction;
  return isCount(value.total) && isCount(value.valid) && isCount(value.invalid) &&
    hasNumbers(value.invalid_by_rule, Object.keys(causeLabels)) &&
    hasMetrics(value.by_category, Object.keys(categoryLabels)) &&
    hasMetrics(value.by_status, Object.keys(statusLabels)) &&
    hasMetrics(value.by_country, Object.keys(countryLabels)) &&
    isCount(satisfaction.closed) && isCount(satisfaction.scored) &&
    (satisfaction.average === null || (typeof satisfaction.average === "number" &&
      Number.isFinite(satisfaction.average))) &&
    hasNumbers(satisfaction.distribution, Object.keys(scoreLabels));
}

async function checkResponse(response: Response): Promise<void> {
  if (!response.ok) throw new IncidentRequestError(messages[response.status] || "No se pudo completar la operación.");
}

export async function analyzeFile(file: File): Promise<IncidentSummary> {
  const body = new FormData();
  body.append("file", file, "incidents.csv");
  let response: Response;
  try {
    response = await fetch("/api/incidents/analyze", { method: "POST", body, cache: "no-store" });
  } catch {
    throw new IncidentRequestError("No se puede conectar con el servicio de análisis.");
  }
  await checkResponse(response);
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    throw new IncidentRequestError("La respuesta del servicio no es válida.");
  }
  if (!isSummary(value)) throw new IncidentRequestError("La respuesta del servicio no es válida.");
  return value;
}

export async function downloadResults(): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/incidents/results/export", { cache: "no-store" });
  } catch {
    throw new IncidentRequestError("No se puede conectar con el servicio de análisis.");
  }
  await checkResponse(response);
  const url = URL.createObjectURL(await response.blob());
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = "results.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}