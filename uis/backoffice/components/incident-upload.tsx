"use client";

import { FileCheck2, FileUp, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";

type Props = {
  busy: boolean;
  onAnalyze: (file: File) => void;
};

export function IncidentUpload({ busy, onAnalyze }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  function submit() {
    if (!file || busy) return;
    onAnalyze(file);
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="upload-section" aria-labelledby="upload-title">
      <div className="upload-intro">
        <div className="upload-icon" aria-hidden="true"><FileUp size={21} /></div>
        <div>
          <p className="section-label">FUENTE DE DATOS</p>
          <h2 id="upload-title">Archivo de incidencias</h2>
        </div>
      </div>
      <div className="upload-actions">
        <label className="file-control">
          <input
            ref={inputRef}
            className="visually-hidden"
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <FileUp size={17} aria-hidden="true" />
          <span>{file ? "Cambiar archivo" : "Seleccionar CSV"}</span>
        </label>
        <span className="file-state" aria-live="polite">
          {file ? <><FileCheck2 size={16} aria-hidden="true" /> Archivo seleccionado</> : "Ningún archivo seleccionado"}
        </span>
        <button className="button button-primary" type="button" disabled={!file || busy} onClick={submit}>
          {busy ? <><LoaderCircle className="spin" size={17} aria-hidden="true" /> Analizando</> : "Analizar archivo"}
        </button>
      </div>
    </section>
  );
}