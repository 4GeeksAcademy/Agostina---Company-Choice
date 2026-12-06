"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CandidateForm } from "@/components/candidate-form";
import { createCandidate } from "@/lib/api";
import type { CandidateInput } from "@/types/tracker";

export function NewCandidate() {
  const params = useSearchParams();
  const back = params.get("back");
  const backUrl = back?.startsWith("/?") ? back : "/";
  async function save(input: CandidateInput) { await createCandidate(input); }
  return <><Link className="back-link" href={backUrl}><ArrowLeft size={16} /> Volver a candidaturas</Link><div className="page-heading compact"><div><p className="eyebrow">PEOPLE &amp; TALENT · ZARAGOZA</p><h1>Nueva candidatura<span className="heading-dot">.</span></h1><p className="subtitle">Datos de la persona candidata</p></div></div><section className="form-section"><div className="section-heading"><div><p className="eyebrow">REGISTRO</p><h2>Información de la candidatura</h2></div><span className="section-index">* OBLIGATORIO</span></div><CandidateForm submitLabel="Registrar candidatura" onSubmit={save} /></section></>;
}