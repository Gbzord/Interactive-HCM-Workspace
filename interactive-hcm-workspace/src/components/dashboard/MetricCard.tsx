interface MetricCardProps {
  label: string;
  value: string | number;
  supportingText: string;
  icon: string;
  tone?: "violet" | "green" | "amber" | "blue";
}

function MetricCard({
  label,
  value,
  supportingText,
  icon,
  tone = "violet",
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className="metric-label">{label}</span>
        <span className={`metric-icon ${tone}`} aria-hidden="true">{icon}</span>
      </div>
      <strong className="metric-value">{value}</strong>
      <span className="metric-supporting">{supportingText}</span>
    </article>
  );
}

export default MetricCard;