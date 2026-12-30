import { backendUrl, safeError } from "@/lib/proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const response = await fetch(backendUrl("/api/incidents/results/export"), {
      cache: "no-store",
      signal: request.signal,
      redirect: "error",
    });
    if (!response.ok) return safeError(response.status);
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="results.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return safeError(502);
  }
}