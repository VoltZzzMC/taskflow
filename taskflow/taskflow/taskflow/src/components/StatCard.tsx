interface Props { label: string; value: number; alert?: boolean; }

export default function StatCard({ label, value, alert = false }: Props) {
  return (
    <div className={`stat ${alert && value > 0 ? 'alert' : ''}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
