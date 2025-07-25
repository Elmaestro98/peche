import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface VesselTypeChartProps {
  data: { type: string; count: number }[];
}

const COLORS = {
  monoxyle: "hsl(141, 100%, 33%)", // senegal-green
  assemblee: "hsl(50, 100%, 50%)", // senegal-yellow
  bateau: "hsl(355, 78%, 52%)", // senegal-red
  fibre: "#3B82F6",
} as const;

const TYPE_LABELS = {
  monoxyle: "Pirogue Monoxyle",
  assemblee: "Pirogue Assemblée",
  bateau: "Bateau Moteur",
  fibre: "Pirogue en Fibre",
} as const;

export default function VesselTypeChart({ data }: VesselTypeChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    name: TYPE_LABELS[item.type as keyof typeof TYPE_LABELS] || item.type,
    fill: COLORS[item.type as keyof typeof COLORS] || "#3B82F6",
  }));

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ value: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-1">{label}</p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">{value}</span>{" "}
            {value === 1 ? "pirogue" : "pirogues"}
          </p>
        </div>
      );
    }
    return null;
  };

  // Calculer le total pour afficher des statistiques
  const totalCount = chartData.reduce((sum, item) => sum + item.count, 0);
  const maxCount = Math.max(...chartData.map((item) => item.count));

  return (
    <div className="w-full">
      {/* En-tête avec statistiques */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Répartition des Types de Pirogues
        </h3>
        <div className="flex gap-6 text-sm text-gray-600">
          <span>
            Total: <strong>{totalCount}</strong> pirogues
          </span>
          <span>
            Type le plus fréquent: <strong>{maxCount}</strong> pirogues
          </span>
        </div>
      </div>

      {/* Graphique */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "#374151" }}
              angle={-45}
              textAnchor="end"
              height={80}
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#374151" }}
              label={{
                value: "Nombre de pirogues",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="count"
              radius={[4, 4, 0, 0]}
              stroke="#ffffff"
              strokeWidth={1}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Légende personnalisée */}
      <div className="mt-4 flex flex-wrap gap-4 justify-center">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-sm"
              style={{ backgroundColor: item.fill }}
            />
            <span className="text-sm text-gray-700">
              {item.name} ({item.count})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
