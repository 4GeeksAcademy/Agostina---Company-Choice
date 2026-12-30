import { ChartNoAxesCombined, CircleAlert, CircleCheck, Layers3 } from "lucide-react";
import type { IncidentSummary } from "@/types/incidents";

type Props = { summary: IncidentSummary };

export function IncidentSummaryView({ summary }: Props) {
  const average = summary.satisfaction.average;
  const items = [
    { label: "Registros totales", value: summary.total.toLocaleString("es-ES"), icon: Layers3, tone: "ink", note: "En el archivo" },
    { label: "Válidos", value: summary.valid.toLocaleString("es-ES"), icon: CircleCheck, tone: "teal", note: "Incluidos en el análisis" },
    { label: "Inválidos", value: summary.invalid.toLocaleString("es-ES"), icon: CircleAlert, tone: "coral", note: "Excluidos del análisis" },
    { label: "Satisfacción media", value: average === null ? "No disponible" : average.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), icon: ChartNoAxesCombined, tone: "gold", note: average === null ? "Sin puntuaciones" : "Sobre 5 puntos" },
  ];

  return (
    <section className="metrics-section" aria-labelledby="metrics-title">
      <div className="section-heading compact-heading">
        <div><p className="section-label">EN CIFRAS</p><h2 id="metrics-title">Resumen general</h2></div>
        <span className="section-caption">Registros del archivo</span>
      </div>
      <div className="metric-grid">
        {items.map(({ label, value, icon: Icon, tone, note }) => (
          <article className="metric-card" key={label}>
            <div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={17} aria-hidden="true" /></span></div>
            <strong className={average === null && label === "Satisfacción media" ? "metric-value unavailable" : "metric-value"}>{value}</strong>
            <span className="metric-note">{note}</span>
          </article>
        ))}
      </div>
    </section>
  );
}