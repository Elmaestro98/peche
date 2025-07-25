import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";

interface RegistrationTrendChartProps {
  data: { month: string; count: number; cumulative: number }[];
}

export default function RegistrationTrendChart({
  data,
}: RegistrationTrendChartProps) {
  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ dataKey: string; value: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-md">
          <p className="font-medium text-gray-800">{label}</p>
          <p className="text-sm text-green-600">
            Nouvelles: {payload.find((p) => p.dataKey === "count")?.value || 0}{" "}
            pirogues
          </p>
          <p className="text-sm text-red-500">
            Total cumulé:{" "}
            {payload.find((p) => p.dataKey === "cumulative")?.value || 0}{" "}
            pirogues
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12 }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            axisLine={{ stroke: "#e5e7eb" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="cumulative"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.1}
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke="#16a34a"
            strokeWidth={3}
            dot={{ fill: "#16a34a", strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: "#16a34a" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
