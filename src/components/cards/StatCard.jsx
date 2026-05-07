import { TrendingUp, TrendingDown } from "lucide-react";

const StatCard = ({ title, value, icon: Icon, color, trend, trendLabel }) => {
  const isPositive = trend > 0;

  return (
    <div className="card" style={{ padding: "var(--space-5)" }}>
      {/* Top row */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: "var(--space-4)",
        }}
      >
        <div
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "var(--radius-md)",
            background: color ? `${color}15` : "var(--color-surface-2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: color ?? "var(--color-text-secondary)",
            flexShrink: 0,
          }}
        >
          {Icon && <Icon size={20} strokeWidth={1.8} />}
        </div>

        {trend != null && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "3px",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-semibold)",
              color: isPositive
                ? "var(--color-success-dark)"
                : "var(--color-danger-dark)",
              background: isPositive
                ? "var(--color-success-bg)"
                : "var(--color-danger-bg)",
              padding: "3px 8px",
              borderRadius: "var(--radius-full)",
            }}
          >
            {isPositive
              ? <TrendingUp size={11} strokeWidth={2.5} />
              : <TrendingDown size={11} strokeWidth={2.5} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      {/* Label */}
      <p
        style={{
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-semibold)",
          color: "var(--color-text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.07em",
          marginBottom: "var(--space-1)",
        }}
      >
        {title}
      </p>

      {/* Value */}
      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-3xl)",
          fontWeight: "var(--font-extrabold)",
          color: "var(--color-text-primary)",
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </h3>

      {trendLabel && (
        <p
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--color-text-muted)",
            marginTop: "var(--space-2)",
          }}
        >
          {trendLabel}
        </p>
      )}
    </div>
  );
};

export default StatCard;
