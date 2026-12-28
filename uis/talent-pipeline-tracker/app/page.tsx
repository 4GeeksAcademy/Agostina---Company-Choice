import { Suspense } from "react";
import { CandidateList } from "@/components/candidate-list";

export default function Home() {
  return <Suspense fallback={<p className="notice" role="status">Cargando candidaturas...</p>}><CandidateList /></Suspense>;
}