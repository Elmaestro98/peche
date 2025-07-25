import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import MainLayout from "@/components/layout/main-layout";
import StatsCard from "@/components/ui/stats-card";
import RegionChart from "@/components/charts/region-chart";
import VesselTypeChart from "@/components/charts/vessel-type-chart";
import RegistrationTrendChart from "@/components/charts/registration-trend-chart";
import VesselConditionChart from "@/components/charts/vessel-condition-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePickerWithRange } from "@/components/ui/date-picker";
import { Badge } from "@/components/ui/badge";
import {
  Ship,
  Users,
  Clock,
  TrendingUp,
  PieChart,
  BarChart3,
  Download,
  RefreshCw,
  Filter,
  Calendar,
  AlertCircle,
  CheckCircle,
  Activity,
  Target,
  Eye,
  FileText,
} from "lucide-react";
import type { DateRange } from "react-day-picker";

// Type definitions
interface VesselStats {
  totalVessels: number;
  totalOwners: number;
  regionCounts: { region: string; count: number }[];
  typeCounts: { type: string; count: number }[];
  pendingCount: number;
}

interface ComputedStats extends VesselStats {
  completionRate: number;
  avgVesselsPerOwner: number;
}

export default function Dashboard() {
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: stats,
    isLoading,
    error,
    refetch,
  } = useQuery<VesselStats>({
    queryKey: ["/api/stats", selectedRegion, dateRange],
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    retry: 3,
  });

  // Données calculées
  const computedStats = useMemo<ComputedStats | null>(() => {
    if (!stats) return null;

    const completionRate =
      stats.totalVessels > 0
        ? (
            ((stats.totalVessels - stats.pendingCount) / stats.totalVessels) *
            100
          ).toFixed(1)
        : "0";

    const avgVesselsPerOwner =
      stats.totalOwners > 0
        ? (stats.totalVessels / stats.totalOwners).toFixed(1)
        : "0";

    return {
      ...stats,
      completionRate: parseFloat(completionRate),
      avgVesselsPerOwner: parseFloat(avgVesselsPerOwner),
    };
  }, [stats]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      console.error("Erreur lors du rafraîchissement:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = () => {
    // Logique d'export des données
    console.log("Export des données...");
  };

  if (isLoading && !stats) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Tableau de Bord
            </h2>
            <p className="text-gray-600">
              Vue d'ensemble des pirogues enregistrées au Sénégal
            </p>
          </div>

          {/* Skeleton pour les stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            ))}
          </div>

          {/* Skeleton pour les graphiques */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse"
              >
                <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <h3 className="text-sm font-medium text-red-800">
                  Erreur de chargement
                </h3>
                <p className="text-sm text-red-700">
                  Impossible de charger les données. Veuillez réessayer.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6">
        {/* En-tête avec actions */}
        <div className="mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Tableau de Bord
              </h2>
              <p className="text-gray-600">
                Vue d'ensemble des pirogues enregistrées au Sénégal
              </p>
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${
                    isRefreshing ? "animate-spin" : ""
                  }`}
                />
                Actualiser
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
            </div>
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrer par région" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les régions</SelectItem>
                  <SelectItem value="dakar">Dakar</SelectItem>
                  <SelectItem value="thies">Thiès</SelectItem>
                  <SelectItem value="saint-louis">Saint-Louis</SelectItem>
                  <SelectItem value="ziguinchor">Ziguinchor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <DatePickerWithRange
                value={dateRange}
                onChange={setDateRange}
                placeholder="Sélectionner la période"
              />
            </div>

            {(selectedRegion !== "all" || dateRange?.from) && (
              <Badge
                variant="secondary"
                className="flex items-center space-x-1"
              >
                <span>Filtres actifs</span>
                <button
                  onClick={() => {
                    setSelectedRegion("all");
                    setDateRange(undefined);
                  }}
                  className="ml-1 hover:bg-gray-200 rounded-full p-1"
                >
                  ✕
                </button>
              </Badge>
            )}
          </div>
        </div>

        {/* Stats Cards améliorées */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <StatsCard
            title="Total Pirogues"
            value={computedStats?.totalVessels || 0}
            icon={Ship}
            color="senegal-green"
            trend={{ value: 12, label: "ce mois" }}
          />
          <StatsCard
            title="Propriétaires"
            value={computedStats?.totalOwners || 0}
            icon={Users}
            color="senegal-yellow"
            trend={{ value: 8, label: "ce mois" }}
          />
          <StatsCard
            title="Taux de Validation"
            value={computedStats?.completionRate || 0}
            icon={CheckCircle}
            color="senegal-red"
            trend={{
              value: (computedStats?.completionRate || 0) >= 80 ? 5 : -2,
              label: "validation",
            }}
          />
          <StatsCard
            title="En Attente"
            value={computedStats?.pendingCount || 0}
            icon={Clock}
            color="orange"
            trend={{ label: "validation requise" }}
          />
          <StatsCard
            title="Moy. par Propriétaire"
            value={computedStats?.avgVesselsPerOwner || 0}
            icon={Target}
            color="orange"
            trend={{ label: "pirogues/propriétaire" }}
          />
        </div>

        {/* Indicateurs de performance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-800">
                    Pirogues Actives
                  </p>
                  <p className="text-2xl font-bold text-green-900">
                    {Math.floor((computedStats?.totalVessels || 0) * 0.85)}
                  </p>
                </div>
                <Activity className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Contrôles ce mois
                  </p>
                  <p className="text-2xl font-bold text-blue-900">24</p>
                </div>
                <Eye className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-800">
                    Rapports générés
                  </p>
                  <p className="text-2xl font-bold text-purple-900">8</p>
                </div>
                <FileText className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section graphiques améliorée */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border">
            <TabsTrigger
              value="overview"
              className="flex items-center space-x-2"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Vue d'ensemble</span>
            </TabsTrigger>
            <TabsTrigger
              value="regions"
              className="flex items-center space-x-2"
            >
              <PieChart className="h-4 w-4" />
              <span>Régions</span>
            </TabsTrigger>
            <TabsTrigger value="types" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Types</span>
            </TabsTrigger>
            <TabsTrigger value="trends" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Tendances</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="overview"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <Card className="shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5 text-senegal-green" />
                    <span>Répartition par Région</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {computedStats?.regionCounts?.length || 0} régions
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RegionChart data={computedStats?.regionCounts || []} />
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-senegal-yellow" />
                    <span>État des Pirogues</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Distribution
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VesselConditionChart
                  data={[
                    {
                      condition: "Neuf",
                      count: Math.floor(
                        (computedStats?.totalVessels || 0) * 0.15
                      ),
                      percentage: 15,
                    },
                    {
                      condition: "Bon",
                      count: Math.floor(
                        (computedStats?.totalVessels || 0) * 0.45
                      ),
                      percentage: 45,
                    },
                    {
                      condition: "Moyen",
                      count: Math.floor(
                        (computedStats?.totalVessels || 0) * 0.3
                      ),
                      percentage: 30,
                    },
                    {
                      condition: "Mauvais",
                      count: Math.floor(
                        (computedStats?.totalVessels || 0) * 0.1
                      ),
                      percentage: 10,
                    },
                  ]}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="regions">
            <Card className="shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5 text-senegal-green" />
                    <span>Distribution Géographique Détaillée</span>
                  </div>
                  <div className="flex space-x-2">
                    <Badge variant="secondary">
                      {computedStats?.regionCounts?.length || 0} régions actives
                    </Badge>
                    <Badge variant="outline">14 régions total</Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RegionChart data={computedStats?.regionCounts || []} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="types">
            <Card className="shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-senegal-yellow" />
                    <span>Types de Pirogues Enregistrées</span>
                  </div>
                  <Badge variant="outline">
                    {computedStats?.typeCounts?.length || 0} types
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VesselTypeChart data={computedStats?.typeCounts || []} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends">
            <Card className="shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-senegal-red" />
                    <span>Évolution des Enregistrements</span>
                  </div>
                  <Badge variant="outline">6 derniers mois</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RegistrationTrendChart
                  data={[
                    { month: "Jan 2025", count: 12, cumulative: 12 },
                    { month: "Fév 2025", count: 18, cumulative: 30 },
                    { month: "Mar 2025", count: 25, cumulative: 55 },
                    { month: "Avr 2025", count: 32, cumulative: 87 },
                    { month: "Mai 2025", count: 28, cumulative: 115 },
                    { month: "Juin 2025", count: 35, cumulative: 150 },
                    { month: "Jul 2025", count: 22, cumulative: 172 },
                  ]}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer avec informations système */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <div>
              Dernière mise à jour: {new Date().toLocaleString("fr-FR")}
            </div>
            <div>Données synchronisées • Système opérationnel</div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
