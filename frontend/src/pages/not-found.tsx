import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const handleGoBack = () => {
    window.history.back();
  };

  const handleGoHome = () => {
    // In a real app, you'd use your router's navigation
    // For demo purposes, we'll just show an alert
    alert("Navigate to home page");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <Card className="w-full max-w-lg shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="pt-8 pb-8 px-8">
          <div className="text-center">
            {/* Error Icon and Code */}
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <AlertCircle className="h-16 w-16 text-red-500 animate-pulse" />
                <div className="absolute -top-1 -right-1 bg-red-100 rounded-full p-1">
                  <span className="text-xs font-bold text-red-600">404</span>
                </div>
              </div>
            </div>

            {/* Main Title */}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Page Not Found
            </h1>

            {/* Subtitle */}
            <p className="text-gray-600 mb-6 leading-relaxed">
              Sorry, we couldn't find the page you're looking for. It might have
              been moved, deleted, or you entered the wrong URL.
            </p>

            {/* Developer Message */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>Developer Note:</strong> Did you forget to add this
                route to your router configuration?
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleGoBack}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 font-medium"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </button>

              <button
                onClick={handleGoHome}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
              >
                <Home className="h-4 w-4" />
                Go Home
              </button>
            </div>

            {/* Additional Help */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                If you believe this is an error, please{" "}
                <button className="text-blue-600 hover:text-blue-800 underline font-medium">
                  contact support
                </button>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
