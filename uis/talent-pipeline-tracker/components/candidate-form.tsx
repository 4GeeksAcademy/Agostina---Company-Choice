"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Save } from "lucide-react";
import type { CandidateInput } from "@/types/tracker";

type Props = {
  initial?: CandidateInput;
  submitLabel: string;
  onSubmit: (input: CandidateInput) => Promise<void>;
  onCancel?: () => void;
};

export function CandidateForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const experience = field("experience_years");
    if (!["full_name", "email", "phone", "position"].every(field) || !experience || !Number.isFinite(Number(experience))) {
      setError("Completa todos los campos obligatorios con valores válidos.");
      return;
    }
    const input: CandidateInput = {
      full_name: field("full_name"), email: field("email"), phone: field("phone"), position: field("position"),
      linkedin_url: field("linkedin_url") || null, cv_url: field("cv_url") || null, experience_years: Number(experience),
    };
    setBusy(true); setError(""); setSuccess("");
    try {
      await onSubmit(input);
      setSuccess("Los datos se han guardado correctamente.");
      if (!initial) form.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudieron guardar los datos.");
    } finally { setBusy(false); }
  }

  return (
    <form className="candidate-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>Nombre completo <span>*</span><input name="full_name" required defaultValue={initial?.full_name} autoComplete="name" /></label>
        <label>Correo electrónico <span>*</span><input name="email" type="email" required defaultValue={initial?.email} autoComplete="email" /></label>
        <label>Teléfono <span>*</span><input name="phone" type="tel" required defaultValue={initial?.phone} autoComplete="tel" /></label>
        <label>Puesto <span>*</span><input name="position" required defaultValue={initial?.position} /></label>
        <label>Años de experiencia <span>*</span><input name="experience_years" type="number" step="any" required defaultValue={initial?.experience_years} /></label>
        <label>LinkedIn <small>Opcional</small><input name="linkedin_url" type="url" defaultValue={initial?.linkedin_url ?? ""} placeholder="https://" /></label>
        <label>Enlace al CV <small>Opcional</small><input name="cv_url" type="url" defaultValue={initial?.cv_url ?? ""} placeholder="https://" /></label>
      </div>
      {error && <p className="feedback error" role="alert">{error}</p>}
      {success && <p className="feedback success" role="status">{success}</p>}
      <div className="form-actions">{onCancel && <button className="button secondary" type="button" onClick={onCancel} disabled={busy}>Cancelar</button>}<button className="button primary" type="submit" disabled={busy}><Save size={16} /> {busy ? "Guardando..." : submitLabel}</button></div>
    </form>
  );
}