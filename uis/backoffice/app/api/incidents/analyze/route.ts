import { backendUrl, safeError } from "@/lib/proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);

    const options: RequestInit & { duplex: "half" } = {
      method: "POST",
      headers,
      body: request.body,
      signal: request.signal,
      cache: "no-store",
      redirect: "error",
      duplex: "half",
    };
    const response = await fetch(backendUrl("/api/incidents/analyze"), options);
    if (!response.ok) return safeError(response.status);
    return new Response(response.body, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return safeError(502);
  }
}