"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Plus, Search, SlidersHorizontal, UsersRound } from "lucide-react";
import { getCandidates } from "@/lib/api";
import { labelFor, stages, statuses } from "@/lib/domain";
import type { Candidate } from "@/types/tracker";

export function CandidateList() {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.toString();
  const [records, setRecords] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const current = new URLSearchParams(query);
    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await getCandidates({ status: current.get("status") || "", stage: current.get("stage") || "", search: current.get("search") || "" }, controller.signal);
        if (!controller.signal.aborted) setRecords(result);
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "No se pudo cargar el listado.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [query, attempt]);

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value); else next.delete(key);
    router.replace(next.toString() ? `/?${next}` : "/", { scroll: false });
  }

  const back = query ? `?back=${encodeURIComponent(`/?${query}`)}` : "";
  return (
    <>
      <div className="page-kicker"><span className="kicker-line" /> ÁREA DE PERSONAS <span>/</span> SELECCIÓN</div>
      <div className="page-heading">
        <div><p className="eyebrow">PEOPLE &amp; TALENT · ZARAGOZA</p><h1>Candidaturas<span className="heading-dot">.</span></h1><p className="subtitle">Seguimiento de los procesos de selección</p></div>
        <Link className="button primary" href={`/candidates/new${back}`}><Plus size={17} /> Nueva candidatura</Link>
      </div>
      <section className="summary-strip" aria-label="Resumen del listado">
        <div className="summary-icon"><UsersRound size={20} /></div>
        <div><span className="summary-label">CANDIDATURAS EN EL LISTADO</span><strong>{loading ? "—" : error ? "—" : records.length}</strong></div>
        <div className="summary-note"><span>Proceso de selección</span><strong>Asistente de Dirección</strong></div>
        <div className="summary-location"><ArrowDownRight size={17} /> Sede Zaragoza</div>
      </section>
      <section className="list-section" aria-labelledby="list-heading">
        <div className="section-heading"><div><p className="eyebrow">PIPELINE DE TALENTO</p><h2 id="list-heading">Todas las candidaturas</h2></div><span className="section-index">01 / LISTADO</span></div>
        <div className="filters">
          <label className="search-box"><Search size={18} /><span className="sr-only">Buscar por nombre o email</span><input type="search" placeholder="Buscar por nombre o email" value={params.get("search") || ""} onChange={(event) => setFilter("search", event.target.value)} /></label>
          <div className="filter-label"><SlidersHorizontal size={16} /> Filtrar</div>
          <label><span className="sr-only">Filtrar por estado</span><select value={params.get("status") || ""} onChange={(event) => setFilter("status", event.target.value)}><option value="">Todos los estados</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label><span className="sr-only">Filtrar por etapa</span><select value={params.get("stage") || ""} onChange={(event) => setFilter("stage", event.target.value)}><option value="">Todas las etapas</option>{Object.entries(stages).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        {loading ? <p className="notice" role="status">Cargando candidaturas...</p> : error ? <div className="notice error" role="alert">{error} <button type="button" className="text-button" onClick={() => setAttempt(attempt + 1)}>Reintentar</button></div> : records.length === 0 ? <p className="notice" role="status">No hay candidaturas para esta búsqueda.</p> : (
          <div className="table-wrap"><table><thead><tr><th>CANDIDATURA</th><th>PUESTO</th><th>ESTADO</th><th>ETAPA</th><th><span className="sr-only">Detalle</span></th></tr></thead><tbody>{records.map((record) => <tr key={record.id}><td><Link className="candidate-name" href={`/candidates/${encodeURIComponent(record.id)}${back}`}>{record.full_name}</Link><span className="candidate-email">{record.email}</span></td><td>{record.position}</td><td><span className={`status-badge status-${Object.hasOwn(statuses, record.status) ? record.status : "unknown"}`}>{labelFor(statuses, record.status)}</span></td><td>{labelFor(stages, record.stage)}</td><td><Link className="row-link" title={`Ver ${record.full_name}`} aria-label={`Ver detalle de ${record.full_name}`} href={`/candidates/${encodeURIComponent(record.id)}${back}`}><ArrowUpRight size={18} /></Link></td></tr>)}</tbody></table></div>
        )}
        {!loading && !error && <div className="list-footer" role="status">{records.length} {records.length === 1 ? "candidatura" : "candidaturas"} <span>TRACKFLOW · PEOPLE &amp; TALENT</span></div>}
      </section>
    </>
  );
}