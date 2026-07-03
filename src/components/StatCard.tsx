export const StatCard = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) => (
  <div className="card px-5 py-4 animate-fade-in">
    <p className="text-xs text-gray-400 mb-1 font-medium">{label}</p>
    <p className="text-2xl font-semibold" style={{ color }}>
      {value}
    </p>
  </div>
);
