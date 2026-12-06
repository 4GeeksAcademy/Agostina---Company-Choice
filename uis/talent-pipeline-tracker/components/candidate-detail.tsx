"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { CandidateForm } from "@/components/candidate-form";
import { addNote, deleteNote, getCandidate, getNotes, updateCandidate, updateProgress } from "@/lib/api";
import { formatDate, labelFor, stages, statuses } from "@/lib/domain";
import type { Candidate, CandidateInput, Note } from "@/types/tracker";

function ExternalValue({ url }: { url: string | null }) {
  if (!url) return <span>No disponible</span>;
  let valid = false;
  try {
    const parsed = new URL(url);
    valid = parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch { valid = false; }
  return valid ? <a className="external-link" href={url} target="_blank" rel="noopener noreferrer">Abrir enlace <ExternalLink size={14} /></a> : <span>Enlace no válido</span>;
}

export function CandidateDetail({ id }: { id: string }) {
  const params = useSearchParams();
  const back = params.get("back");
  const backUrl = back?.startsWith("/?") ? back : "/";
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteMessage, setNoteMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setNotesLoading(true); setError(""); setNotesError("");
      async function loadRecord() {
        try { const result = await getCandidate(id, controller.signal); if (!controller.signal.aborted) setCandidate(result); }
        catch (reason) { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "No se pudo cargar la candidatura."); }
        finally { if (!controller.signal.aborted) setLoading(false); }
      }
      async function loadNotes() {
        try { const result = await getNotes(id, controller.signal); if (!controller.signal.aborted) setNotes(result.data); }
        catch (reason) { if (!controller.signal.aborted) setNotesError(reason instanceof Error ? reason.message : "No se pudieron cargar las notas."); }
        finally { if (!controller.signal.aborted) setNotesLoading(false); }
      }
      await Promise.all([loadRecord(), loadNotes()]);
    }
    void load();
    return () => controller.abort();
  }, [id, attempt]);

  async function changeProgress(field: "status" | "stage", value: string) {
    setSaving(true); setMutationError(""); setMessage("");
    try { setCandidate(await updateProgress(id, { [field]: value })); setMessage("Candidatura actualizada."); }
    catch (reason) { setMutationError(reason instanceof Error ? reason.message : "No se pudo actualizar la candidatura."); }
    finally { setSaving(false); }
  }

  async function saveCandidate(input: CandidateInput) {
    setCandidate(await updateCandidate(id, input));
  }

  async function createNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = noteText.trim();
    if (!text) { setNotesError("Escribe una nota antes de guardarla."); return; }
    setNoteBusy(true); setNotesError(""); setNoteMessage("");
    try { await addNote(id, text); setNoteText(""); setNotes((await getNotes(id)).data); setNoteMessage("Nota añadida."); }
    catch (reason) { setNotesError(reason instanceof Error ? reason.message : "No se pudo añadir la nota."); }
    finally { setNoteBusy(false); }
  }

  async function removeNote(noteId: string) {
    setNoteBusy(true); setNotesError(""); setNoteMessage("");
    try { await deleteNote(id, noteId); setNotes((current) => current.filter((note) => note.id !== noteId)); setNoteMessage("Nota eliminada."); }
    catch (reason) { setNotesError(reason instanceof Error ? reason.message : "No se pudo eliminar la nota."); }
    finally { setNoteBusy(false); }
  }

  return <>
    <Link className="back-link" href={backUrl}><ArrowLeft size={16} /> Volver a candidaturas</Link>
    {loading ? <p className="notice" role="status">Cargando candidatura...</p> : error || !candidate ? <div className="notice error" role="alert">{error || "No se encontró la candidatura."} <button className="text-button" onClick={() => setAttempt(attempt + 1)}>Reintentar</button></div> : <>
      <div className="page-heading compact"><div><p className="eyebrow">CANDIDATURA · {formatDate(candidate.applied_at)}</p><h1>{candidate.full_name}<span className="heading-dot">.</span></h1><p className="subtitle">{candidate.position}</p></div><button className="button secondary" onClick={() => setEditing(!editing)}><Pencil size={16} /> {editing ? "Cerrar edición" : "Editar datos"}</button></div>
      <div className="detail-grid"><div>
        <section className="detail-section"><div className="section-heading"><div><p className="eyebrow">PERFIL</p><h2>Información personal</h2></div><span className="section-index">01 / DATOS</span></div>
          {editing ? <CandidateForm key={candidate.id} initial={candidate} submitLabel="Guardar cambios" onSubmit={saveCandidate} onCancel={() => setEditing(false)} /> : <dl className="details"><div><dt>Nombre completo</dt><dd>{candidate.full_name}</dd></div><div><dt>Correo electrónico</dt><dd>{candidate.email}</dd></div><div><dt>Teléfono</dt><dd>{candidate.phone}</dd></div><div><dt>Puesto</dt><dd>{candidate.position}</dd></div><div><dt>Años de experiencia</dt><dd>{candidate.experience_years}</dd></div><div><dt>Fecha de candidatura</dt><dd>{formatDate(candidate.applied_at)}</dd></div><div><dt>LinkedIn</dt><dd><ExternalValue url={candidate.linkedin_url} /></dd></div><div><dt>Currículum</dt><dd><ExternalValue url={candidate.cv_url} /></dd></div></dl>}
        </section>
        <section className="detail-section notes-section"><div className="section-heading"><div><p className="eyebrow">SEGUIMIENTO</p><h2>Notas internas</h2></div><span className="section-index">02 / NOTAS</span></div>
          {notesLoading ? <p className="notice" role="status">Cargando notas...</p> : <>{notes.length === 0 && !notesError ? <p className="empty-notes">Todavía no hay notas.</p> : <ul className="notes-list">{notes.map((note) => <li key={note.id}><div><span>{formatDate(note.created_at)}</span><p>{note.content}</p></div><button className="icon-button" type="button" title="Eliminar nota" aria-label="Eliminar nota" disabled={noteBusy} onClick={() => void removeNote(note.id)}><Trash2 size={16} /></button></li>)}</ul>}</>}
          {notesError && <p className="feedback error" role="alert">{notesError} <button className="text-button" onClick={() => setAttempt(attempt + 1)}>Reintentar</button></p>}{noteMessage && <p className="feedback success" role="status">{noteMessage}</p>}
          <form onSubmit={createNote} className="note-form"><label htmlFor="note">Nueva nota</label><textarea id="note" value={noteText} onChange={(event) => setNoteText(event.target.value)} rows={3} required placeholder="Escribe una nota interna" /><button className="button secondary" disabled={noteBusy || notesLoading}><Plus size={16} /> {noteBusy ? "Guardando..." : "Añadir nota"}</button></form>
        </section>
      </div><aside className="detail-section progress-section"><p className="eyebrow">PIPELINE</p><h2>Estado del proceso</h2><p className="muted">Actualizado el {formatDate(candidate.updated_at)}</p><label htmlFor="candidate-status">Estado</label><select id="candidate-status" disabled={saving} value={Object.hasOwn(statuses, candidate.status) ? candidate.status : ""} onChange={(event) => void changeProgress("status", event.target.value)}>{!Object.hasOwn(statuses, candidate.status) && <option value="">Sin información</option>}{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><label htmlFor="candidate-stage">Etapa</label><select id="candidate-stage" disabled={saving} value={Object.hasOwn(stages, candidate.stage) ? candidate.stage : ""} onChange={(event) => void changeProgress("stage", event.target.value)}>{!Object.hasOwn(stages, candidate.stage) && <option value="">Sin información</option>}{Object.entries(stages).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{saving && <p className="feedback" role="status">Actualizando...</p>}{message && <p className="feedback success" role="status">{message}</p>}{mutationError && <p className="feedback error" role="alert">{mutationError}</p>}<span className="sr-only">{labelFor(statuses, candidate.status)}; {labelFor(stages, candidate.stage)}</span></aside></div>
    </>}
  </>;
}