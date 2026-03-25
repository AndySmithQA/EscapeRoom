import type { PipelineStage } from "../types";

export function PipelineView({ stages }: { stages: PipelineStage[] }) {
  return (
    <div className="pipeline-view mono">
      <h4 className="pipeline-view__title">Delivery pipeline (live readout)</h4>
      <p className="pipeline-view__sub">
        SREs triage deploy trains like this: green CI does not mean gold prod — watch
        canary + SLO gates tied to the same change ID.
      </p>
      <ol className="pipeline-view__list">
        {stages.map((s) => (
          <li
            key={s.id}
            className={`pipeline-view__stage pipeline-view__stage--${s.status}`}
          >
            <span className="pipeline-view__dot" aria-hidden />
            <div>
              <strong>{s.name}</strong>
              <div className="pipeline-view__detail">{s.detail}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
