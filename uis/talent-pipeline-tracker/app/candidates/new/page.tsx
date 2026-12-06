import { Suspense } from "react";
import { NewCandidate } from "@/components/new-candidate";

export default function NewCandidatePage() {
  return <Suspense fallback={<p className="notice" role="status">Cargando formulario...</p>}><NewCandidate /></Suspense>;
}