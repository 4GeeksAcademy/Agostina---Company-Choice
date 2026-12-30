"use client";

import { CheckCircle2, Download, FileSearch, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";
import { IncidentBreakdowns } from "@/components/incident-breakdowns";
import { IncidentSummaryView } from "@/components/incident-summary";
import { IncidentUpload } from "@/components/incident-upload";
import { analyzeFile, downloadResults, IncidentRequestError } from "@/lib/incidents-api";
import type { IncidentSummary } from "@/types/incidents";

export default function IncidentsPage() {
  const [summary, setSummary] = useState<IncidentSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  async function handleAnalyze(file: File) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setSummary(null);
    setError("");
    try {
      setSummary(await analyzeFile(file));
    } catch (reason) {
      setError(reason instanceof IncidentRequestError ? reason.message : "No se pudo completar el análisis.");
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  async function handleDownload() {
    if (!summary || busy || downloading || error) return;
    setDownloading(true);
    try {
      await downloadResults();
    } catch (reason) {
      setError(reason instanceof IncidentRequestError ? reason.message : "No se pudieron descargar los resultados.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <div className="workspace-breadcrumb"><span>TRACKFLOW TECH</span><span aria-hidden="true">/</span><span>EXPERIENCIA DEL CLIENTE</span></div>
      <div className="page-heading">
        <div><p className="page-kicker"><span /> CENTRO DE OPERACIONES</p><h1>Análisis de incidencias<span>.</span></h1><p className="page-subtitle">Una visión clara de la experiencia de nuestros clientes.</p></div>
        <button className="button button-secondary" type="button" disabled={!summary || busy || downloading || Boolean(error)} onClick={handleDownload}>
          {downloading ? <LoaderCircle className="spin" size={17} aria-hidden="true" /> : <Download size={17} aria-hidden="true" />}
          Descargar CSV
        </button>
      </div>

      <IncidentUpload busy={busy} onAnalyze={handleAnalyze} />
      {busy && <p className="feedback info" role="status">Analizando incidencias...</p>}
      {error && <p className="feedback error" role="alert">{error}</p>}
      {summary && !error && <p className="feedback success" role="status"><CheckCircle2 size={16} aria-hidden="true" /> Análisis completado</p>}

      {summary ? (
        <>
          <IncidentSummaryView summary={summary} />
          {summary.valid === 0 && <p className="empty-valid" role="status">No hay registros válidos para calcular los desgloses.</p>}
          <IncidentBreakdowns summary={summary} />
        </>
      ) : !busy && (
        <section className="empty-state" aria-label="Sin análisis">
          <div className="empty-icon" aria-hidden="true"><FileSearch size={25} /></div>
          <h2>Sin análisis disponible</h2>
          <p>Los resultados aparecerán aquí.</p>
        </section>
      )}
      <footer className="workspace-footer"><span>TRACKFLOW <strong>TECH</strong></span><span>EXPERIENCIA DEL CLIENTE</span></footer>
    </>
  );
}