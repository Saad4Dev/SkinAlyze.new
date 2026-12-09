import { ScoreNumber, useAnimatedValue } from "../demo/motion";
import type { SkinMetric } from "../demo/skinInsights";

export function SkinMetricCard({ metric }: { metric: SkinMetric }) {
  const displayed = useAnimatedValue(metric.score);
  return (
    <details className="skin-metric">
      <summary>
        <span>{metric.label}</span>
        <strong>
          <ScoreNumber value={metric.score} displayed={displayed} />
          <small>/100</small>
        </strong>
        <progress
          aria-label={metric.label + " sample score"}
          aria-valuenow={metric.score}
          value={displayed}
          max={100}
        />
      </summary>
      <div className="skin-metric-detail">
        <p>{metric.meaning}</p>
        <p>
          <strong>Try this:</strong> {metric.next}
        </p>
      </div>
    </details>
  );
}
