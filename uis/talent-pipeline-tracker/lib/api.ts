import type { Candidate, CandidateInput, CandidatePage, Filters, NotePage } from "@/types/tracker";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  if (!baseUrl) throw new Error("Falta configurar la URL de la API.");
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: { ...(options?.body ? { "Content-Type": "application/json" } : {}), ...options?.headers },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`No se pudo completar la operación (HTTP ${response.status}).`);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function getCandidates(filters: Filters, signal?: AbortSignal): Promise<Candidate[]> {
  const records: Candidate[] = [];
  let page = 1;
  let total = 0;
  do {
    const query = new URLSearchParams({ page: String(page), limit: "100" });
    for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
    const result = await request<CandidatePage>(`/records?${query}`, { signal });
    if (!Array.isArray(result.data) || !Number.isFinite(result.total)) throw new Error("La API devolvió un listado inesperado.");
    records.push(...result.data);
    total = result.total;
    if (result.data.length === 0 && records.length < total) throw new Error("La API devolvió una página incompleta.");
    page += 1;
  } while (records.length < total);
  return records;
}

const recordPath = (id: string) => `/records/${encodeURIComponent(id)}`;

export async function getCandidate(id: string, signal?: AbortSignal) {
  return request<Candidate>(recordPath(id), { signal });
}

export async function getNotes(id: string, signal?: AbortSignal) {
  return request<NotePage>(`${recordPath(id)}/notes`, { signal });
}

export async function createCandidate(input: CandidateInput) {
  return request<Candidate>("/records", { method: "POST", body: JSON.stringify(input) });
}

export async function updateCandidate(id: string, input: CandidateInput) {
  return request<Candidate>(recordPath(id), { method: "PUT", body: JSON.stringify(input) });
}

export async function updateProgress(id: string, input: { status?: string; stage?: string }) {
  return request<Candidate>(recordPath(id), { method: "PATCH", body: JSON.stringify(input) });
}

export async function addNote(id: string, content: string) {
  return request<unknown>(`${recordPath(id)}/notes`, { method: "POST", body: JSON.stringify({ content }) });
}

export async function deleteNote(id: string, noteId: string) {
  return request<void>(`${recordPath(id)}/notes/${encodeURIComponent(noteId)}`, { method: "DELETE" });
}