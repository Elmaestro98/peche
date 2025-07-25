import { useState, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search as SearchIcon, Eye, Edit, MapPin, Loader2 } from "lucide-react";
import type { Vessel, Owner } from "@/shared/schema";

interface VesselWithOwner extends Vessel {
  owner: Owner;
}

interface SearchFilters {
  search: string;
  type?: string;
  region?: string;
  condition?: string;
}

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({
    search: "",
  });

  // Débounce pour éviter trop de requêtes
  useMemo(() => {
    const timeoutId = setTimeout(() => {
      setFilters((prev) => ({ ...prev, search: searchQuery }));
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const {
    data: vessels = [],
    isLoading,
    error,
  } = useQuery<VesselWithOwner[]>({
    queryKey: ["/api/vessels", filters],
    enabled: filters.search.length > 2, // Recherche minimum 3 caractères
  });

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setFilters((prev) => ({ ...prev, search: searchQuery }));
    },
    [searchQuery]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
    },
    []
  );

  const getConditionColor = useCallback((condition: string): string => {
    const colors = {
      neuf: "bg-green-100 text-green-800",
      bon: "bg-green-100 text-green-800",
      moyen: "bg-yellow-100 text-yellow-800",
      mauvais: "bg-red-100 text-red-800",
    };
    return (
      colors[condition as keyof typeof colors] || "bg-gray-100 text-gray-800"
    );
  }, []);

  const getTypeColor = useCallback((type: string): string => {
    const colors = {
      monoxyle: "bg-senegal-green bg-opacity-10 text-senegal-green",
      assemblee: "bg-senegal-yellow bg-opacity-10 text-yellow-700",
      bateau: "bg-senegal-red bg-opacity-10 text-red-700",
      fibre: "bg-blue-100 text-blue-800",
    };
    return colors[type as keyof typeof colors] || "bg-blue-100 text-blue-800";
  }, []);

  const getTypeLabel = useCallback((type: string): string => {
    const labels = {
      monoxyle: "Monoxyle",
      assemblee: "Assemblée",
      bateau: "Bateau Moteur",
      fibre: "Fibre",
    };
    return labels[type as keyof typeof labels] || type;
  }, []);

  const getConditionLabel = useCallback((condition: string): string => {
    const labels = {
      neuf: "Neuf",
      bon: "Bon",
      moyen: "Moyen",
      mauvais: "Mauvais",
    };
    return labels[condition as keyof typeof labels] || condition;
  }, []);

  const handleViewVessel = useCallback((vesselId: string) => {
    // Navigation vers la page de détail
    console.log("Voir pirogue:", vesselId);
  }, []);

  const handleEditVessel = useCallback((vesselId: string) => {
    // Navigation vers la page d'édition
    console.log("Modifier pirogue:", vesselId);
  }, []);

  const handleViewLocation = useCallback((vesselId: string) => {
    // Afficher la localisation
    console.log("Voir localisation:", vesselId);
  }, []);

  const renderLoadingState = () => (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="animate-pulse border rounded-lg p-4">
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 bg-gray-200 rounded mb-2 w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );

  const renderEmptyState = () => {
    if (filters.search.length === 0) {
      return (
        <div className="text-center py-12 text-gray-500">
          <SearchIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Saisissez au moins 3 caractères pour commencer la recherche</p>
        </div>
      );
    }

    if (filters.search.length > 0 && filters.search.length < 3) {
      return (
        <div className="text-center py-12 text-gray-500">
          <p>Continuez à taper... (minimum 3 caractères)</p>
        </div>
      );
    }

    return (
      <div className="text-center py-12 text-gray-500">
        <SearchIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>Aucun résultat trouvé pour "{filters.search}"</p>
        <p className="text-sm mt-2">
          Essayez avec d'autres termes de recherche
        </p>
      </div>
    );
  };

  const renderErrorState = () => (
    <div className="text-center py-12 text-red-500">
      <p>Erreur lors de la recherche</p>
      <Button
        variant="outline"
        onClick={() => window.location.reload()}
        className="mt-2"
      >
        Réessayer
      </Button>
    </div>
  );

  const renderTable = () => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Pirogue
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Propriétaire
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Type
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Région
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              État
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {vessels.map((vessel) => (
            <tr key={vessel.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {vessel.vesselName || "Sans nom"}
                  </div>
                  <div className="text-sm text-gray-500">
                    {vessel.registrationNumber}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {vessel.owner.firstName} {vessel.owner.lastName}
                  </div>
                  {vessel.owner.phoneNumber && (
                    <div className="text-sm text-gray-500">
                      {vessel.owner.phoneNumber}
                    </div>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge className={getTypeColor(vessel.vesselType)}>
                  {getTypeLabel(vessel.vesselType)}
                </Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {vessel.region}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge className={getConditionColor(vessel.vesselCondition)}>
                  {getConditionLabel(vessel.vesselCondition)}
                </Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-senegal-green hover:text-green-600"
                    onClick={() => handleViewVessel(vessel.id.toString())}
                    title="Voir les détails"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-senegal-yellow hover:text-yellow-600"
                    onClick={() => handleEditVessel(vessel.id.toString())}
                    title="Modifier"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-800"
                    onClick={() => handleViewLocation(vessel.id.toString())}
                    title="Voir la localisation"
                  >
                    <MapPin className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Recherche et Filtres
          </h2>
          <p className="text-gray-600">
            Rechercher des pirogues et propriétaires dans la base de données
          </p>
        </div>

        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Rechercher par numéro d'enregistrement, nom du propriétaire, nom de pirogue..."
                  value={searchQuery}
                  onChange={handleInputChange}
                  className="pl-10"
                />
              </div>
              <Button
                type="submit"
                className="bg-senegal-green hover:bg-green-600"
                disabled={isLoading || searchQuery.length < 3}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <SearchIcon className="h-4 w-4 mr-2" />
                )}
                Rechercher
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Search Results */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Résultats de Recherche</CardTitle>
              {vessels.length > 0 && (
                <Badge variant="secondary">
                  {vessels.length} résultat{vessels.length > 1 ? "s" : ""}{" "}
                  trouvé{vessels.length > 1 ? "s" : ""}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {error
              ? renderErrorState()
              : isLoading
              ? renderLoadingState()
              : vessels.length === 0
              ? renderEmptyState()
              : renderTable()}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
