import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: "senegal-green" | "senegal-yellow" | "senegal-red" | "orange";
  trend?: {
    value?: number;
    label: string;
  };
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  color,
  trend,
}: StatsCardProps) {
  const getColorClasses = (colorName: string) => {
    switch (colorName) {
      case "senegal-green":
        return {
          text: "text-senegal-green",
          bg: "bg-senegal-green bg-opacity-10",
          icon: "text-senegal-green",
        };
      case "senegal-yellow":
        return {
          text: "text-senegal-yellow",
          bg: "bg-senegal-yellow bg-opacity-10",
          icon: "text-senegal-yellow",
        };
      case "senegal-red":
        return {
          text: "text-senegal-red",
          bg: "bg-senegal-red bg-opacity-10",
          icon: "text-senegal-red",
        };
      case "orange":
        return {
          text: "text-orange-500",
          bg: "bg-orange-100",
          icon: "text-orange-500",
        };
      default:
        return {
          text: "text-gray-800",
          bg: "bg-gray-100",
          icon: "text-gray-600",
        };
    }
  };

  const colorClasses = getColorClasses(color);

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className={`text-3xl font-bold ${colorClasses.text}`}>
              {value.toLocaleString()}
            </p>
          </div>
          <div
            className={`w-12 h-12 ${colorClasses.bg} rounded-lg flex items-center justify-center`}
          >
            <Icon className={`${colorClasses.icon} h-6 w-6`} />
          </div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center text-sm">
            {trend.value && (
              <>
                <span className="text-green-600 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />+{trend.value}%
                </span>
                <span className="text-gray-600 ml-2">{trend.label}</span>
              </>
            )}
            {!trend.value && (
              <span className="text-gray-600">{trend.label}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
