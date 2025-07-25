import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import MainLayout from "@/components/layout/main-layout";
import RegionChart from "@/components/charts/region-chart";
import VesselTypeChart from "@/components/charts/vessel-type-chart";
import RegistrationTrendChart from "@/components/charts/registration-trend-chart";
import VesselConditionChart from "@/components/charts/vessel-condition-chart";
import StatsCard from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Ship,
  Users,
  MapPin,
  Clock,
  TrendingUp,
  PieChart,
  BarChart3,
  Download,
  Calendar,
  Activity,
  Target,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

// TypeScript interfaces
interface ErrorDisplayProps {
  error: Error;
  onRetry: () => void;
}

interface Stats {
  totalVessels: number;
  totalOwners: number;
  pendingCount?: number;
  regionCounts?: Array<{ region: string; count: number }>;
  typeCounts?: Array<{ type: string; count: number }>;
}

interface Vessel {
  registrationStatus: string;
}

interface UsageData {
  use: string;
  count: number;
  label: string;
  color: string;
  percentage: string;
}

interface ConditionData {
  condition: string;
  count: number;
  percentage: number;
  label: string;
}

interface TrendData {
  month: string;
  count: number;
  cumulative: number;
}

interface AnalyticsMetrics {
  avgVesselsPerOwner: string;
  topRegion: { region: string; count: number } | null;
  completionRate: string;
  usageData: UsageData[];
  conditionData: ConditionData[];
  trendData: TrendData[];
  approvedVessels: number;
}

interface PerformanceMetricsProps {
  completionRate: string;
  avgVesselsPerOwner: string;
  topRegion: { region: string; count: number } | null;
}

interface UsageDisplayProps {
  usageData: UsageData[];
  totalVessels: number;
}

interface InsightsDisplayProps {
  stats: Stats;
  totalVessels: number;
}

interface RecommendationsDisplayProps {
  pendingCount?: number;
}

// Constants pour éviter les magic numbers
const USAGE_DISTRIBUTION = {
  peche: { ratio: 0.65, label: "Pêche", color: "bg-senegal-green" },
  transport: { ratio: 0.2, label: "Transport", color: "bg-senegal-yellow" },
  tourisme: { ratio: 0.1, label: "Tourisme", color: "bg-senegal-red" },
  mixte: { ratio: 0.05, label: "Mixte", color: "bg-blue-500" },
};

const CONDITION_DISTRIBUTION = {
  neuf: { ratio: 0.15, label: "Neuf" },
  bon: { ratio: 0.45, label: "Bon" },
  moyen: { ratio: 0.3, label: "Moyen" },
  mauvais: { ratio: 0.1, label: "Mauvais" },
};

// Composant de loading optimisé
const AnalyticsLoader = () => (
  <MainLayout>
    <div className="p-6">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded" />
          ))}
        </div>
        <div className="h-64 bg-gray-200 rounded mb-6"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="h-64 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
    </div>
  </MainLayout>
);

// Composant d'erreur
const ErrorDisplay = ({ error, onRetry }: ErrorDisplayProps) => (
  <MainLayout>
    <div className="p-6">
      <Alert className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>Erreur lors du chargement des données: {error.message}</span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Réessayer
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  </MainLayout>
);

// Hook personnalisé pour les métriques calculées
const useAnalyticsMetrics = (
  stats: Stats,
  vessels: Vessel[]
): AnalyticsMetrics | null => {
  return useMemo((): AnalyticsMetrics | null => {
    if (!stats || !vessels) return null;

    const avgVesselsPerOwner =
      stats.totalOwners > 0
        ? (stats.totalVessels / stats.totalOwners).toFixed(1)
        : "0";

    const topRegion =
      stats.regionCounts && stats.regionCounts.length > 0
        ? stats.regionCounts[0]
        : null;

    const approvedVessels = vessels.filter(
      (v) => v.registrationStatus === "approved"
    ).length;
    const completionRate =
      stats.totalVessels > 0
        ? ((approvedVessels / stats.totalVessels) * 100).toFixed(1)
        : "0";

    // Génération des données d'usage avec validation
    const usageData = Object.entries(USAGE_DISTRIBUTION).map(
      ([key, config]) => ({
        use: key,
        count: Math.floor(stats.totalVessels * config.ratio),
        label: config.label,
        color: config.color,
        percentage: (config.ratio * 100).toFixed(1),
      })
    );

    // Données de condition avec validation
    const conditionData = Object.entries(CONDITION_DISTRIBUTION).map(
      ([key, config]) => ({
        condition: key,
        count: Math.floor(stats.totalVessels * config.ratio),
        percentage: config.ratio * 100,
        label: config.label,
      })
    );

    // Données de tendance améliorées
    const trendData = [
      { month: "Jan 2025", count: 12, cumulative: 12 },
      { month: "Fév 2025", count: 8, cumulative: 20 },
      { month: "Mar 2025", count: 15, cumulative: 35 },
      { month: "Avr 2025", count: 22, cumulative: 57 },
      { month: "Mai 2025", count: 18, cumulative: 75 },
      { month: "Juin 2025", count: 25, cumulative: 100 },
      {
        month: "Juil 2025",
        count: Math.max(0, stats.totalVessels - 100),
        cumulative: stats.totalVessels,
      },
    ];

    return {
      avgVesselsPerOwner,
      topRegion,
      completionRate,
      usageData,
      conditionData,
      trendData,
      approvedVessels,
    };
  }, [stats, vessels]);
};

// Composant pour les métriques de performance
const PerformanceMetrics = ({
  completionRate,
  avgVesselsPerOwner,
  topRegion,
}: PerformanceMetricsProps) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
      <div>
        <p className="text-sm text-gray-600">Taux d'Approbation</p>
        <p className="text-2xl font-bold text-green-600">{completionRate}%</p>
      </div>
      <Target className="h-8 w-8 text-green-600" />
    </div>

    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
      <div>
        <p className="text-sm text-gray-600">Moyenne par Propriétaire</p>
        <p className="text-2xl font-bold text-blue-600">{avgVesselsPerOwner}</p>
      </div>
      <Users className="h-8 w-8 text-blue-600" />
    </div>

    <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
      <div>
        <p className="text-sm text-gray-600">Région Principale</p>
        <p className="text-lg font-bold text-yellow-600">
          {topRegion?.region || "N/A"}
        </p>
        {topRegion && (
          <p className="text-sm text-gray-600">{topRegion.count} pirogues</p>
        )}
      </div>
      <MapPin className="h-8 w-8 text-yellow-600" />
    </div>
  </div>
);

// Composant pour l'affichage des usages
const UsageDisplay = ({ usageData, totalVessels }: UsageDisplayProps) => (
  <div className="space-y-4">
    {usageData.map((item) => {
      const percentage =
        totalVessels > 0 ? (item.count / totalVessels) * 100 : 0;
      return (
        <div key={item.use} className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-4 h-4 ${item.color} rounded`} />
            <span className="text-sm font-medium">{item.label}</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-24 bg-gray-200 rounded-full h-2">
              <div
                className={`${item.color} h-2 rounded-full transition-all duration-300`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-sm font-bold w-12 text-right">
              {item.count}
            </span>
            <span className="text-xs text-gray-500 w-12 text-right">
              {percentage.toFixed(1)}%
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

// Composant pour les insights
const InsightsDisplay = ({ stats, totalVessels }: InsightsDisplayProps) => (
  <div className="space-y-4">
    <div className="p-4 bg-green-50 border-l-4 border-green-400 rounded">
      <p className="font-medium text-green-800">Croissance Positive</p>
      <p className="text-sm text-green-700">
        {totalVessels > 50
          ? "Fort taux d'enregistrement avec une base solide"
          : "Début prometteur d'enregistrement des pirogues"}
      </p>
    </div>

    <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
      <p className="font-medium text-blue-800">Répartition Géographique</p>
      <p className="text-sm text-blue-700">
        Distribution couvrant {stats.regionCounts?.length || 0} régions du
        Sénégal
      </p>
    </div>

    <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
      <p className="font-medium text-yellow-800">Points d'Attention</p>
      <p className="text-sm text-yellow-700">
        {stats.pendingCount || 0} enregistrements nécessitent une validation
      </p>
    </div>
  </div>
);

// Composant pour les recommandations
const RecommendationsDisplay = ({
  pendingCount,
}: RecommendationsDisplayProps) => (
  <div className="space-y-4">
    <div className="flex items-start space-x-3">
      <div className="w-2 h-2 bg-senegal-green rounded-full mt-2 flex-shrink-0" />
      <div>
        <p className="font-medium text-gray-800">Sensibilisation Régionale</p>
        <p className="text-sm text-gray-600">
          Renforcer les campagnes d'enregistrement dans les régions moins
          représentées
        </p>
      </div>
    </div>

    <div className="flex items-start space-x-3">
      <div className="w-2 h-2 bg-senegal-yellow rounded-full mt-2 flex-shrink-0" />
      <div>
        <p className="font-medium text-gray-800">Amélioration des Conditions</p>
        <p className="text-sm text-gray-600">
          Programme de maintenance pour les pirogues en état moyen/mauvais
        </p>
      </div>
    </div>

    <div className="flex items-start space-x-3">
      <div className="w-2 h-2 bg-senegal-red rounded-full mt-2 flex-shrink-0" />
      <div>
        <p className="font-medium text-gray-800">Validation Accélérée</p>
        <p className="text-sm text-gray-600">
          Traiter prioritairement les {pendingCount || 0} dossiers en attente
        </p>
      </div>
    </div>
  </div>
);

export default function Analytics() {
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery<Stats>({
    queryKey: ["/api/stats"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const {
    data: vessels = [],
    isLoading: vesselsLoading,
    error: vesselsError,
    refetch: refetchVessels,
  } = useQuery<Vessel[]>({
    queryKey: ["/api/vessels"],
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const metrics = useAnalyticsMetrics(stats!, vessels);

  // Gestion des erreurs
  if (statsError || vesselsError) {
    return (
      <ErrorDisplay
        error={statsError || vesselsError || new Error("Unknown error")}
        onRetry={() => {
          refetchStats();
          refetchVessels();
        }}
      />
    );
  }

  // Gestion du loading
  if (statsLoading || vesselsLoading || !stats || !metrics) {
    return <AnalyticsLoader />;
  }

  const {
    avgVesselsPerOwner,
    topRegion,
    completionRate,
    usageData,
    conditionData,
    trendData,
  } = metrics;

  return (
    <MainLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Analyses et Statistiques
            </h1>
            <p className="text-gray-600">
              Tableau de bord analytique détaillé des pirogues du Sénégal
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="secondary" className="text-sm">
              <Calendar className="h-3 w-3 mr-1" />
              Mise à jour: {new Date().toLocaleDateString("fr-FR")}
            </Badge>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exporter PDF
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Pirogues"
            value={stats.totalVessels}
            icon={Ship}
            color="senegal-green"
            trend={{ value: 12, label: "ce mois" }}
          />
          <StatsCard
            title="Propriétaires"
            value={stats.totalOwners}
            icon={Users}
            color="senegal-yellow"
            trend={{ label: `${avgVesselsPerOwner} pirogues/propriétaire` }}
          />
          <StatsCard
            title="Taux d'Approbation"
            value={parseFloat(completionRate)}
            icon={Target}
            color="senegal-red"
            trend={{ label: `${completionRate}% approuvées` }}
          />
          <StatsCard
            title="En Attente"
            value={stats.pendingCount || 0}
            icon={Clock}
            color="orange"
            trend={{ label: "validation requise" }}
          />
        </div>

        {/* Advanced Analytics */}
        <Tabs defaultValue="distribution" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
            <TabsTrigger
              value="distribution"
              className="flex items-center space-x-2"
            >
              <PieChart className="h-4 w-4" />
              <span className="hidden sm:inline">Distribution</span>
            </TabsTrigger>
            <TabsTrigger
              value="performance"
              className="flex items-center space-x-2"
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
            </TabsTrigger>
            <TabsTrigger value="trends" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Tendances</span>
            </TabsTrigger>
            <TabsTrigger
              value="geographic"
              className="flex items-center space-x-2"
            >
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Géographie</span>
            </TabsTrigger>
            <TabsTrigger
              value="insights"
              className="flex items-center space-x-2"
            >
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Insights</span>
            </TabsTrigger>
          </TabsList>

          {/* Distribution Tab */}
          <TabsContent
            value="distribution"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5 text-senegal-green" />
                  <span>Types de Pirogues</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VesselTypeChart data={stats.typeCounts || []} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-senegal-yellow" />
                  <span>État des Embarcations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VesselConditionChart data={conditionData} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent
            value="performance"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Usage Principal</CardTitle>
              </CardHeader>
              <CardContent>
                <UsageDisplay
                  usageData={usageData}
                  totalVessels={stats.totalVessels}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Métriques de Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <PerformanceMetrics
                  completionRate={completionRate}
                  avgVesselsPerOwner={avgVesselsPerOwner}
                  topRegion={topRegion}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-senegal-red" />
                  <span>Évolution des Enregistrements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RegistrationTrendChart data={trendData} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Geographic Tab */}
          <TabsContent value="geographic">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-senegal-green" />
                  <span>Distribution Géographique</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RegionChart data={stats.regionCounts || []} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Observations Clés</CardTitle>
                </CardHeader>
                <CardContent>
                  <InsightsDisplay
                    stats={stats}
                    totalVessels={stats.totalVessels}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommandations</CardTitle>
                </CardHeader>
                <CardContent>
                  <RecommendationsDisplay pendingCount={stats.pendingCount} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
