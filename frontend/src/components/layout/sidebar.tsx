import { useAuth } from "../hooks/use-auth-hook";
import { Button } from "../ui/button";
import { useLocation } from "wouter";
import {
  Ship,
  BarChart3,
  UserPlus,
  Users,
  Map,
  Search,
  LogOut,
  X,
  TrendingUp,
} from "lucide-react";
import { useEffect, useCallback } from "react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavigationItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();

  const navigationItems: NavigationItem[] = [
    {
      path: "/",
      label: "Tableau de Bord",
      icon: BarChart3,
      description: "Vue d'ensemble des données",
    },
    {
      path: "/analytics",
      label: "Analyses Avancées",
      icon: TrendingUp,
      description: "Analyses statistiques détaillées",
    },
    {
      path: "/vessels",
      label: "Enregistrement Pirogues",
      icon: UserPlus,
      description: "Enregistrer de nouvelles pirogues",
    },
    {
      path: "/owners",
      label: "Gestion Propriétaires",
      icon: Users,
      description: "Gérer les propriétaires de pirogues",
    },
    {
      path: "/map",
      label: "Cartographie",
      icon: Map,
      description: "Visualisation cartographique",
    },
    {
      path: "/search",
      label: "Recherche & Filtres",
      icon: Search,
      description: "Rechercher et filtrer les données",
    },
  ];

  const handleNavigation = useCallback(
    (path: string) => {
      setLocation(path);
      onClose();
    },
    [setLocation, onClose]
  );

  const handleLogout = useCallback(() => {
    if (logoutMutation.isPending) return;
    logoutMutation.mutate();
  }, [logoutMutation]);

  // Gérer la fermeture avec la touche Échap
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscapeKey);
      // Empêcher le scroll du body quand la sidebar est ouverte sur mobile
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Fonction pour obtenir les initiales de l'utilisateur
  const getUserInitials = (firstName?: string, lastName?: string): string => {
    const first = firstName?.charAt(0)?.toUpperCase() || "";
    const last = lastName?.charAt(0)?.toUpperCase() || "";
    return first + last || "U";
  };

  // Fonction pour formater le rôle utilisateur
  const formatUserRole = (role?: string): string => {
    switch (role) {
      case "admin":
        return "Administrateur";
      case "supervisor":
        return "Superviseur";
      case "agent":
        return "Agent Local";
      default:
        return "Utilisateur";
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={onClose}
          role="button"
          tabIndex={0}
          aria-label="Fermer la sidebar"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              onClose();
            }
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          bg-white w-64 min-h-screen shadow-lg border-r border-gray-200 fixed lg:relative lg:translate-x-0 
          transform transition-transform duration-300 ease-in-out z-30
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        role="navigation"
        aria-label="Navigation principale"
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div
                className="w-10 h-10 bg-senegal-green rounded-lg flex items-center justify-center"
                aria-hidden="true"
              >
                <Ship className="text-white h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  SRP Sénégal
                </h2>
                <p className="text-sm text-gray-600">Recensement Pirogues</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden"
              aria-label="Fermer la sidebar"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-6" role="navigation" aria-label="Menu principal">
          <ul className="space-y-2 px-4" role="list">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;

              return (
                <li key={item.path} role="listitem">
                  <button
                    onClick={() => handleNavigation(item.path)}
                    className={`
                        w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors
                        focus:outline-none focus:ring-2 focus:ring-senegal-green focus:ring-offset-2
                        ${
                          isActive
                            ? "bg-senegal-green text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        }
                      `}
                    aria-current={isActive ? "page" : undefined}
                    title={item.description}
                  >
                    <Icon
                      className="h-5 w-5 flex-shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Info & Logout */}
        <div className="border-t border-gray-200 mt-6 pt-6 px-4">
          <div className="flex items-center space-x-3 px-3 py-2 mb-3">
            <div
              className="w-8 h-8 bg-senegal-yellow rounded-full flex items-center justify-center flex-shrink-0"
              aria-hidden="true"
            >
              <span className="text-sm font-medium text-gray-800">
                {getUserInitials(user?.firstName, user?.lastName)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {user?.firstName && user?.lastName
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email || "Utilisateur"}
              </p>
              <p className="text-xs text-gray-600 truncate">
                {formatUserRole(user?.role)}
                {user?.assignedRegion && ` - ${user.assignedRegion}`}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-gray-700 hover:bg-gray-100 focus:ring-2 focus:ring-senegal-green focus:ring-offset-2"
            disabled={logoutMutation.isPending}
            aria-label="Se déconnecter de l'application"
          >
            <LogOut className="h-4 w-4 mr-2 flex-shrink-0" aria-hidden="true" />
            {logoutMutation.isPending ? "Déconnexion..." : "Déconnexion"}
          </Button>
        </div>
      </aside>
    </>
  );
}
