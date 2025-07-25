import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "./sidebar";
import Header from "./Header";

interface MainLayoutProps {
  children: React.ReactNode;
}

interface StatsData {
  totalVessels?: number;
  // Ajoutez d'autres propriétés selon votre API
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Utilisation de useCallback pour optimiser les performances
  const handleSidebarToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  // Configuration plus complète de la query
  const { data: stats } = useQuery<StatsData>({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      const response = await fetch("/api/stats");
      if (!response.ok) {
        throw new Error("Erreur lors de la récupération des statistiques");
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

      <div className="flex-1 flex flex-col lg:ml-0 overflow-hidden">
        <Header
          onMenuClick={handleSidebarToggle}
          totalVessels={stats?.totalVessels}
        />

        <main className="flex-1 overflow-y-auto bg-white">
          <div className="container mx-auto px-4 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
