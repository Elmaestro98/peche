import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/components/layout/main-layout";
import OwnerForm from "@/components/form/owner-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Plus,
  Phone,
  MapPin,
  User,
  SortAsc,
  SortDesc,
} from "lucide-react";
import type { Owner } from "@/shared/schema";

type SortField = "firstName" | "lastName" | "region" | "createdAt";
type SortOrder = "asc" | "desc";

interface OwnerWithBoats extends Owner {
  boatCount?: number;
  lastActivity?: string;
}

export default function OwnerManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [sortField, setSortField] = useState<SortField>("firstName");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [filterRegion, setFilterRegion] = useState("");

  const {
    data: owners = [],
    isLoading,
    error,
  } = useQuery<OwnerWithBoats[]>({
    queryKey: ["/api/owners", { search: searchQuery, region: filterRegion }],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Filtrage et tri des propriétaires
  const filteredAndSortedOwners = useMemo(() => {
    const filtered = owners.filter((owner) => {
      const matchesSearch =
        !searchQuery ||
        `${owner.firstName} ${owner.lastName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        owner.nationalIdNumber
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        owner.phoneNumber?.includes(searchQuery);

      const matchesRegion = !filterRegion || owner.region === filterRegion;

      return matchesSearch && matchesRegion;
    });

    // Tri
    filtered.sort((a, b) => {
      let aValue: string | number = "";
      let bValue: string | number = "";

      switch (sortField) {
        case "firstName":
          aValue = a.firstName.toLowerCase();
          bValue = b.firstName.toLowerCase();
          break;
        case "lastName":
          aValue = a.lastName.toLowerCase();
          bValue = b.lastName.toLowerCase();
          break;
        case "region":
          aValue = a.region.toLowerCase();
          bValue = b.region.toLowerCase();
          break;
        case "createdAt":
          aValue = new Date(a.createdAt || "").getTime();
          bValue = new Date(b.createdAt || "").getTime();
          break;
      }

      if (sortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [owners, searchQuery, filterRegion, sortField, sortOrder]);

  // Régions uniques pour le filtre
  const uniqueRegions = useMemo(
    () => Array.from(new Set(owners.map((owner) => owner.region))).sort(),
    [owners]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleFormSuccess = () => {
    setIsDialogOpen(false);
    // Invalider le cache pour refetch les données
    // queryClient.invalidateQueries(["/api/owners"]);
  };

  if (error) {
    return (
      <MainLayout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">
              Erreur lors du chargement des propriétaires
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Gestion des Propriétaires
            </h2>
            <p className="text-gray-600">
              Enregistrer et gérer les propriétaires de pirogues
            </p>
            <div className="mt-2">
              <Badge variant="outline" className="mr-2">
                Total: {owners.length} propriétaires
              </Badge>
              {searchQuery && (
                <Badge variant="secondary">
                  Résultats: {filteredAndSortedOwners.length}
                </Badge>
              )}
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-senegal-green hover:bg-green-600">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Propriétaire
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Enregistrer un Nouveau Propriétaire</DialogTitle>
              </DialogHeader>
              <OwnerForm onSuccess={handleFormSuccess} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Filtres et recherche */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Barre de recherche */}
            <div className="md:col-span-6 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Rechercher par nom, prénom, numéro d'identité..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filtre par région */}
            <div className="md:col-span-3">
              <select
                value={filterRegion}
                onChange={(e) => setFilterRegion(e.target.value)}
                className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-senegal-green"
              >
                <option value="">Toutes les régions</option>
                {uniqueRegions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            {/* Tri */}
            <div className="md:col-span-3 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSort("firstName")}
                className="flex-1"
              >
                <User className="h-4 w-4 mr-1" />
                Nom
                {sortField === "firstName" &&
                  (sortOrder === "asc" ? (
                    <SortAsc className="h-4 w-4 ml-1" />
                  ) : (
                    <SortDesc className="h-4 w-4 ml-1" />
                  ))}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSort("region")}
                className="flex-1"
              >
                <MapPin className="h-4 w-4 mr-1" />
                Région
                {sortField === "region" &&
                  (sortOrder === "asc" ? (
                    <SortAsc className="h-4 w-4 ml-1" />
                  ) : (
                    <SortDesc className="h-4 w-4 ml-1" />
                  ))}
              </Button>
            </div>
          </div>
        </div>

        {/* Liste des propriétaires */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            // Skeleton loader amélioré
            [...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : filteredAndSortedOwners.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="text-gray-500">
                {searchQuery || filterRegion ? (
                  <div>
                    <p className="text-lg mb-2">Aucun propriétaire trouvé</p>
                    <p className="text-sm">
                      Essayez de modifier vos critères de recherche
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg mb-2">
                      Aucun propriétaire enregistré
                    </p>
                    <p className="text-sm">
                      Commencez par enregistrer votre premier propriétaire
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            filteredAndSortedOwners.map((owner) => (
              <Card
                key={owner.id}
                className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-senegal-green"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">
                      {owner.firstName} {owner.lastName}
                    </CardTitle>
                    {owner.boatCount && (
                      <Badge variant="secondary" className="text-xs">
                        {owner.boatCount} pirogues
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {owner.profession && (
                      <div className="flex items-center text-sm text-gray-600">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        {owner.profession}
                      </div>
                    )}

                    {owner.phoneNumber && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-2 text-gray-400" />
                        <a
                          href={`tel:${owner.phoneNumber}`}
                          className="hover:text-senegal-green"
                        >
                          {owner.phoneNumber}
                        </a>
                      </div>
                    )}

                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                      <span>
                        {owner.region}
                        {owner.commune && `, ${owner.commune}`}
                      </span>
                    </div>

                    {owner.nationalIdNumber && (
                      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                        <strong>ID:</strong> {owner.nationalIdNumber}
                      </div>
                    )}

                    {owner.lastActivity && (
                      <div className="text-xs text-gray-500 border-t pt-2">
                        Dernière activité:{" "}
                        {new Date(owner.lastActivity).toLocaleDateString(
                          "fr-FR"
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}
