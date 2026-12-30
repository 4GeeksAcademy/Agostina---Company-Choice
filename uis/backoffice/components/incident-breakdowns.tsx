import { AlertCircle, ArrowRight, BarChart3 } from "lucide-react";
import { categoryLabels, causeLabels, countryLabels, scoreLabels, statusLabels } from "@/lib/incident-labels";
import type { IncidentSummary, Metric } from "@/types/incidents";

type Props = { summary: IncidentSummary };

function MetricRows({ values, labels, tone }: { values: Record<string, Metric>; labels: Record<string, string>; tone: string }) {
  return (
    <ul className="bar-list">
      {Object.entries(labels).map(([key, label]) => {
        const metric = values[key];
        return (
          <li className="bar-row" key={key}>
            <div className="bar-label"><span>{label}</span><span><strong>{metric.count.toLocaleString("es-ES")}</strong><span className="bar-percent">{metric.percentage.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</span></span></div>
            <div className="bar-track" aria-hidden="true"><div className={`bar-fill ${tone}`} style={{ width: `${Math.min(metric.percentage, 100)}%` }} /></div>
          </li>
        );
      })}
    </ul>
  );
}

export function IncidentBreakdowns({ summary }: Props) {
  const { satisfaction } = summary;
  const activeCauses = Object.values(summary.invalid_by_rule).filter((count) => count > 0).length;

  return (
    <div className="analysis-sections">
      <section className="breakdown-section" aria-labelledby="categories-title">
        <div className="section-heading"><div><p className="section-label">QUÉ ESTÁ OCURRIENDO</p><h2 id="categories-title">Por categoría</h2></div><BarChart3 size={19} className="section-icon" aria-hidden="true" /></div>
        <MetricRows values={summary.by_category} labels={categoryLabels} tone="teal-fill" />
      </section>
      <div className="breakdown-column">
        <section className="breakdown-section" aria-labelledby="status-title">
          <div className="section-heading"><div><p className="section-label">EVOLUCIÓN</p><h2 id="status-title">Por estado</h2></div><span className="section-caption">Válidos</span></div>
          <MetricRows values={summary.by_status} labels={statusLabels} tone="coral-fill" />
        </section>
        <section className="breakdown-section country-section" aria-labelledby="country-title">
          <div className="section-heading"><div><p className="section-label">DÓNDE OCURRE</p><h2 id="country-title">Por país</h2></div><span className="section-caption">Válidos</span></div>
          <MetricRows values={summary.by_country} labels={countryLabels} tone="ink-fill" />
        </section>
      </div>
      <section className="breakdown-section satisfaction-section" aria-labelledby="satisfaction-title">
        <div className="section-heading"><div><p className="section-label">EXPERIENCIA DEL CLIENTE</p><h2 id="satisfaction-title">Distribución de satisfacción</h2></div><span className="section-caption">Incidencias cerradas</span></div>
        <div className="satisfaction-layout">
          <div className="score-overview">
            <span className="score-label">PUNTUACIÓN MEDIA</span>
            <strong>{satisfaction.average === null ? "—" : satisfaction.average.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            <span>{satisfaction.average === null ? "No disponible" : "de 5 puntos"}</span>
            <p>{satisfaction.scored.toLocaleString("es-ES")} de {satisfaction.closed.toLocaleString("es-ES")} cerradas puntuadas</p>
          </div>
          <ul className="score-list">
            {Object.entries(scoreLabels).reverse().map(([score, label]) => {
              const count = satisfaction.distribution[score as keyof typeof satisfaction.distribution];
              const width = satisfaction.scored ? (count / satisfaction.scored) * 100 : 0;
              return <li className="score-row" key={score}><span className="score-number">{score}</span><span className="score-description">{label}</span><div className="bar-track" aria-hidden="true"><div className="bar-fill gold-fill" style={{ width: `${Math.min(width, 100)}%` }} /></div><strong>{count.toLocaleString("es-ES")}</strong></li>;
            })}
          </ul>
        </div>
      </section>
      <section className="breakdown-section quality-section" aria-labelledby="quality-title">
        <div className="section-heading"><div><p className="section-label">CALIDAD DE DATOS</p><h2 id="quality-title">Registros inválidos</h2></div><AlertCircle size={19} className="section-icon" aria-hidden="true" /></div>
        <div className="quality-summary">
          <div><strong>{summary.invalid.toLocaleString("es-ES")}</strong><span>registros excluidos</span></div>
          <div><strong>{activeCauses.toLocaleString("es-ES")}</strong><span>tipos de incidencia</span></div>
        </div>
        <details className="causes-details">
          <summary>Ver causas de invalidez <ArrowRight size={16} aria-hidden="true" /></summary>
          <ul className="cause-list">
            {Object.entries(causeLabels).map(([key, label]) => (
              <li key={key}><span>{label}</span><strong>{summary.invalid_by_rule[key as keyof typeof summary.invalid_by_rule].toLocaleString("es-ES")}</strong></li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}