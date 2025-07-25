import { useEffect, useRef, useState, useCallback } from "react";
import { Filter, Download, Maximize2, RefreshCw, MapPin } from "lucide-react";

// Simulation des données vessels pour la démo
const mockVessels = [
  {
    id: 1,
    vesselName: "Téranga I",
    registrationNumber: "DK-001-2024",
    vesselType: "monoxyle",
    vesselCondition: "bon",
    region: "Dakar",
    latitude: 14.6928,
    longitude: -17.4467,
    owner: { firstName: "Mamadou", lastName: "Diop" },
  },
  {
    id: 2,
    vesselName: "Ndakarou",
    registrationNumber: "DK-002-2024",
    vesselType: "assemblee",
    vesselCondition: "neuf",
    region: "Dakar",
    latitude: 14.7167,
    longitude: -17.4677,
    owner: { firstName: "Fatou", lastName: "Sall" },
  },
  {
    id: 3,
    vesselName: "Soumbédioune",
    registrationNumber: "DK-003-2024",
    vesselType: "bateau",
    vesselCondition: "moyen",
    region: "Dakar",
    latitude: 14.6892,
    longitude: -17.458,
    owner: { firstName: "Ousmane", lastName: "Fall" },
  },
  {
    id: 4,
    vesselName: "Saint-Louis Express",
    registrationNumber: "SL-001-2024",
    vesselType: "fibre",
    vesselCondition: "bon",
    region: "Saint-Louis",
    latitude: 16.0469,
    longitude: -16.4907,
    owner: { firstName: "Issa", lastName: "Ndiaye" },
  },
  {
    id: 5,
    vesselName: "Casamance",
    registrationNumber: "ZG-001-2024",
    vesselType: "monoxyle",
    vesselCondition: "mauvais",
    region: "Ziguinchor",
    latitude: 12.56,
    longitude: -16.2734,
    owner: { firstName: "Abdou", lastName: "Badji" },
  },
];

// Déclaration globale pour Leaflet
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    L: any;
  }
}

export default function MapView() {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersLayerRef = useRef<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [filters, setFilters] = useState({
    region: "",
    vesselType: "",
    condition: "",
  });

  // Simulation de l'API avec filtrage
  const getFilteredVessels = useCallback(() => {
    return mockVessels.filter((vessel) => {
      const regionMatch =
        !filters.region ||
        filters.region === "all" ||
        vessel.region === filters.region;
      const typeMatch =
        !filters.vesselType ||
        filters.vesselType === "all" ||
        vessel.vesselType === filters.vesselType;
      const conditionMatch =
        !filters.condition ||
        filters.condition === "all" ||
        vessel.vesselCondition === filters.condition;

      return regionMatch && typeMatch && conditionMatch;
    });
  }, [filters]);

  const vessels = getFilteredVessels();

  // Chargement dynamique de Leaflet
  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window !== "undefined" && !window.L) {
        try {
          // Charger le CSS de Leaflet
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
          link.integrity =
            "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
          link.crossOrigin = "";
          document.head.appendChild(link);

          // Charger le JS de Leaflet
          const script = document.createElement("script");
          script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
          script.integrity =
            "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
          script.crossOrigin = "";

          script.onload = () => {
            initializeMap();
            setIsMapLoaded(true);
            setIsLoading(false);
          };

          script.onerror = () => {
            console.error("Erreur lors du chargement de Leaflet");
            setIsLoading(false);
          };

          document.head.appendChild(script);
        } catch (error) {
          console.error("Erreur lors du chargement de Leaflet:", error);
          setIsLoading(false);
        }
      } else if (window.L) {
        initializeMap();
        setIsMapLoaded(true);
        setIsLoading(false);
      }
    };

    const initializeMap = () => {
      if (!mapRef.current || mapInstanceRef.current) return;

      try {
        // Initialiser la carte centrée sur le Sénégal
        const map = window.L.map(mapRef.current, {
          center: [14.6928, -17.4467],
          zoom: 7,
          zoomControl: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          dragging: true,
        });

        // Ajouter les tuiles OpenStreetMap
        window.L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution:
              '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
          }
        ).addTo(map);

        // Créer un groupe de couches pour les marqueurs
        const markersLayer = window.L.layerGroup().addTo(map);
        markersLayerRef.current = markersLayer;

        mapInstanceRef.current = map;
      } catch (error) {
        console.error("Erreur lors de l'initialisation de la carte:", error);
      }
    };

    loadLeaflet();

    // Nettoyage
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (markersLayerRef.current) {
        markersLayerRef.current = null;
      }
    };
  }, []);

  // Mise à jour des marqueurs
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current || !isMapLoaded)
      return;

    // Effacer tous les marqueurs existants
    markersLayerRef.current.clearLayers();

    // Ajouter les nouveaux marqueurs
    vessels.forEach((vessel) => {
      if (vessel.latitude && vessel.longitude) {
        const lat = parseFloat(vessel.latitude.toString());
        const lng = parseFloat(vessel.longitude.toString());

        // Couleurs des icônes selon le type de pirogue
        const getVesselColor = (type: string) => {
          switch (type) {
            case "monoxyle":
              return "#00A651";
            case "assemblee":
              return "#FFCC00";
            case "bateau":
              return "#E31E24";
            case "fibre":
              return "#3B82F6";
            default:
              return "#6B7280";
          }
        };

        const getConditionColor = (condition: string) => {
          switch (condition) {
            case "neuf":
              return "#10B981";
            case "bon":
              return "#F59E0B";
            case "moyen":
              return "#EF4444";
            case "mauvais":
              return "#7F1D1D";
            default:
              return "#6B7280";
          }
        };

        // Créer le marqueur
        const marker = window.L.circleMarker([lat, lng], {
          radius: 10,
          fillColor: getVesselColor(vessel.vesselType),
          color: "#fff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        });

        // Contenu du popup amélioré
        const popupContent = `
          <div style="font-family: Inter, sans-serif; min-width: 200px;">
            <div style="display: flex; align-items: center; margin-bottom: 8px;">
              <div style="width: 12px; height: 12px; background-color: ${getVesselColor(
                vessel.vesselType
              )}; border-radius: 50%; margin-right: 8px;"></div>
              <h3 style="margin: 0; font-size: 16px; font-weight: 600; color: #1F2937;">${
                vessel.vesselName
              }</h3>
            </div>
            <div style="background-color: #F9FAFB; padding: 12px; border-radius: 8px; margin-bottom: 8px;">
              <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px; font-size: 13px;">
                <span style="font-weight: 500; color: #374151;">N°:</span>
                <span style="color: #6B7280;">${
                  vessel.registrationNumber
                }</span>
                <span style="font-weight: 500; color: #374151;">Type:</span>
                <span style="color: #6B7280;">${getVesselTypeLabel(
                  vessel.vesselType
                )}</span>
                <span style="font-weight: 500; color: #374151;">Propriétaire:</span>
                <span style="color: #6B7280;">${vessel.owner.firstName} ${
          vessel.owner.lastName
        }</span>
                <span style="font-weight: 500; color: #374151;">Région:</span>
                <span style="color: #6B7280;">${vessel.region}</span>
                <span style="font-weight: 500; color: #374151;">État:</span>
                <span style="color: ${getConditionColor(
                  vessel.vesselCondition
                )}; font-weight: 500;">${getConditionLabel(
          vessel.vesselCondition
        )}</span>
              </div>
            </div>
            <div style="text-align: center; font-size: 11px; color: #9CA3AF;">
              Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, {
          maxWidth: 300,
          className: "custom-popup",
        });

        // Ajouter au groupe de marqueurs
        markersLayerRef.current.addLayer(marker);
      }
    });

    // Ajuster la vue si il y a des marqueurs
    if (vessels.length > 0) {
      const group = new window.L.featureGroup(
        markersLayerRef.current.getLayers()
      );
      if (group.getBounds().isValid()) {
        mapInstanceRef.current.fitBounds(group.getBounds(), {
          padding: [20, 20],
        });
      }
    }
  }, [vessels, isMapLoaded]);

  // Fonctions utilitaires
  const getVesselTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      monoxyle: "Pirogue Monoxyle",
      assemblee: "Pirogue Assemblée",
      bateau: "Bateau Moteur",
      fibre: "Pirogue en Fibre",
    };
    return types[type] || type;
  };

  const getConditionLabel = (condition: string) => {
    const conditions: Record<string, string> = {
      neuf: "Neuf",
      bon: "Bon",
      moyen: "Moyen",
      mauvais: "Mauvais",
    };
    return conditions[condition] || condition;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      mapRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const resetFilters = () => {
    setFilters({ region: "", vesselType: "", condition: "" });
  };

  const exportData = () => {
    const dataStr = JSON.stringify(vessels, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const exportFileDefaultName = "pirogues_data.json";

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  const senegalRegions = [
    "Dakar",
    "Thiès",
    "Saint-Louis",
    "Ziguinchor",
    "Diourbel",
    "Fatick",
    "Kaolack",
    "Kolda",
    "Louga",
    "Matam",
    "Tambacounda",
    "Kaffrine",
    "Kédougou",
    "Sédhiou",
  ];

  const vesselTypes = [
    { value: "monoxyle", label: "Pirogue Monoxyle" },
    { value: "assemblee", label: "Pirogue Assemblée" },
    { value: "bateau", label: "Bateau Moteur" },
    { value: "fibre", label: "Pirogue en Fibre" },
  ];

  const conditions = [
    { value: "neuf", label: "Neuf" },
    { value: "bon", label: "Bon" },
    { value: "moyen", label: "Moyen" },
    { value: "mauvais", label: "Mauvais" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Cartographie des Pirogues
              </h2>
              <p className="text-gray-600">
                Localisation géographique des pirogues enregistrées au Sénégal
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                <MapPin className="h-4 w-4 mr-1" />
                {vessels.length} pirogues
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar des filtres */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center mb-4">
                <Filter className="h-5 w-5 mr-2 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">Filtres</h3>
              </div>

              <div className="space-y-6">
                {/* Filtre Région */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Région
                  </label>
                  <select
                    value={filters.region}
                    onChange={(e) =>
                      setFilters({ ...filters, region: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Toutes les régions</option>
                    {senegalRegions.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtre Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type de Pirogue
                  </label>
                  <select
                    value={filters.vesselType}
                    onChange={(e) =>
                      setFilters({ ...filters, vesselType: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Tous les types</option>
                    {vesselTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtre État */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    État
                  </label>
                  <select
                    value={filters.condition}
                    onChange={(e) =>
                      setFilters({ ...filters, condition: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Tous les états</option>
                    {conditions.map((condition) => (
                      <option key={condition.value} value={condition.value}>
                        {condition.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={resetFilters}
                  className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réinitialiser
                </button>
              </div>

              {/* Légende */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-4">
                  Légende
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-green-600 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">
                      Pirogue Monoxyle
                    </span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-yellow-500 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">
                      Pirogue Assemblée
                    </span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-red-600 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">Bateau Moteur</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-600">
                      Pirogue en Fibre
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conteneur de la carte */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div
                ref={mapRef}
                className={`w-full rounded-lg border border-gray-200 transition-all duration-300 ${
                  isFullscreen ? "h-screen" : "h-96"
                }`}
                style={{ minHeight: "500px" }}
              >
                {isLoading && (
                  <div className="flex items-center justify-center h-full bg-gray-100 text-gray-500">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-3"></div>
                      <p className="text-sm">Chargement de la carte...</p>
                    </div>
                  </div>
                )}

                {!isLoading && !isMapLoaded && (
                  <div className="flex items-center justify-center h-full bg-red-50 text-red-500">
                    <div className="text-center">
                      <p className="text-sm">
                        Erreur lors du chargement de la carte
                      </p>
                      <button
                        onClick={() => window.location.reload()}
                        className="mt-2 text-xs text-red-600 hover:text-red-800 underline"
                      >
                        Réessayer
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Contrôles de la carte */}
              <div className="flex items-center justify-between mt-6">
                <div className="flex items-center space-x-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                    {vessels.length} pirogues affichées
                  </span>
                  {vessels.length > 0 && (
                    <span className="text-sm text-gray-500">
                      Cliquez sur les marqueurs pour plus d'informations
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={exportData}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Exporter
                  </button>
                  <button
                    onClick={toggleFullscreen}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                  >
                    <Maximize2 className="h-4 w-4 mr-2" />
                    {isFullscreen ? "Quitter" : "Plein Écran"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
