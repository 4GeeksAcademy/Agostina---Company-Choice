const messages: Record<number, string> = {
  400: "El archivo está vacío o tiene un formato incorrecto.",
  404: "No hay resultados disponibles para descargar.",
  422: "Selecciona un archivo CSV válido.",
  500: "No se pudo completar el análisis.",
  502: "No se puede conectar con el servicio de análisis.",
};

export function backendUrl(path: string): URL {
  const base = new URL(process.env.TRACKFLOW_BACKEND_URL || "http://127.0.0.1:8000");
  if (base.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
    throw new Error("Invalid private backend configuration");
  }
  return new URL(path, base);
}

export function safeError(status: number): Response {
  const code = status in messages ? status : 502;
  return Response.json({ detail: messages[code] }, {
    status: code,
    headers: { "Cache-Control": "no-store" },
  });
}