export default function StatCard({ title, value }) {
  return (
    <div className="card stat-card">
      <div className="stat-label">{title}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}
