import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  Legend,
  Cell,
  Tooltip,
} from "recharts";
import React from "react";

interface VesselConditionData {
  condition: string;
  count: number;
  percentage: number;
}

interface VesselConditionChartProps {
  data: VesselConditionData[];
}

const CONDITION_COLORS = {
  neuf: "#10B981", // Emerald - Green
  bon: "#3B82F6", // Blue
  moyen: "#F59E0B", // Amber - Yellow
  mauvais: "#EF4444", // Red
  default: "#6B7280", // Gray for unknown conditions
} as const;

const CONDITION_LABELS = {
  neuf: "Neuf",
  bon: "Bon",
  moyen: "Moyen",
  mauvais: "Mauvais",
} as const;

type ConditionKey = keyof typeof CONDITION_LABELS;

interface TooltipPayload {
  payload: {
    name: string;
    count: number;
    percentage: number;
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
}

interface LabelProps {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percent: number;
}

export default function VesselConditionChart({
  data,
}: VesselConditionChartProps) {
  // Transform and validate data
  const chartData = data.map((item) => {
    const conditionKey = item.condition.toLowerCase() as ConditionKey;
    const isValidCondition = conditionKey in CONDITION_LABELS;

    return {
      ...item,
      name: isValidCondition
        ? CONDITION_LABELS[conditionKey]
        : item.condition.charAt(0).toUpperCase() + item.condition.slice(1),
      fill: isValidCondition
        ? CONDITION_COLORS[conditionKey]
        : CONDITION_COLORS.default,
      uv: Math.max(0, Math.min(100, item.percentage)), // Clamp percentage between 0-100
      angle: Math.max(15, (item.percentage * 360) / 100), // Minimum angle for visibility
    };
  });

  const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-1">
            {data.payload.name}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">{data.payload.count}</span> pirogues
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">
              {data.payload.percentage.toFixed(1)}%
            </span>{" "}
            du total
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: LabelProps): React.JSX.Element => {
    // Only show label if percentage is significant enough
    if (percent < 0.05) {
      return <></>; // Return empty fragment instead of null
    }

    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize="12"
        fontWeight="500"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center">
        <p className="text-gray-500">Aucune donnée disponible</p>
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="30%"
          outerRadius="85%"
          data={chartData}
          startAngle={90}
          endAngle={-270}
        >
          <RadialBar
            label={CustomLabel}
            background={{ fill: "#f3f4f6", fillOpacity: 0.3 }}
            dataKey="uv"
            cornerRadius={4}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.fill}
                stroke={entry.fill}
                strokeWidth={1}
              />
            ))}
          </RadialBar>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconSize={14}
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{
              paddingTop: "20px",
              fontSize: "14px",
            }}
            formatter={(value: string, entry: { color?: string }) => (
              <span
                style={{
                  color: entry.color || "#000",
                  fontSize: "13px",
                  fontWeight: "500",
                }}
              >
                {value}
              </span>
            )}
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}
