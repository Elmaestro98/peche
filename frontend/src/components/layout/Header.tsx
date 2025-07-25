import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Calendar, Ship, Menu } from "lucide-react";
interface HeaderProps {
  onMenuClick: () => void;
  totalVessels?: number;
}
function Header({ onMenuClick, totalVessels }: HeaderProps) {
  const currentDate = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuClick}
            className="lg:hidden text-gray-600 hover:text-gray-800"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Système de Recensement des Pirogues
            </h1>
            <p className="text-sm text-gray-600">
              Ministère de la Pêche et de l'Économie Maritime
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg">
            <Calendar className="h-4 w-4 text-gray-600" />
            <span className="text-sm text-gray-800">{currentDate}</span>
          </div>

          {totalVessels !== undefined && (
            <Badge className="bg-senegal-green text-white px-3 py-2">
              <Ship className="h-4 w-4 mr-1" />
              <span className="font-medium">{totalVessels}</span>
              <span className="ml-1 text-xs">pirogues</span>
            </Badge>
          )}
        </div>
      </div>
    </header>
  );
}
export default Header;
