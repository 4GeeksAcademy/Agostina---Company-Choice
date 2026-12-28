import { Suspense } from "react";
import { CandidateDetail } from "@/components/candidate-detail";

async function CandidateRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CandidateDetail id={id} />;
}

export default function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p className="notice" role="status">Cargando candidatura...</p>}><CandidateRoute params={params} /></Suspense>;
}