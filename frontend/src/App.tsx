import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/components/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import Dashboard from "@/pages/dashboard";
import Analytics from "@/pages/analytics";
import VesselRegistration from "@/pages/vessel-registration";
import OwnerManagement from "@/pages/owner-management";
import MapView from "@/pages/map-view";
import Search from "@/pages/search";
import AuthPage from "@/pages/auth-page";
import NotFound from "@/pages/not-found";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

// Loading component for suspense fallback
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

// Error fallback component
const ErrorFallback = ({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-4">
    <h2 className="text-2xl font-bold text-red-600 mb-4">
      Something went wrong
    </h2>
    <p className="text-gray-600 mb-4 text-center max-w-md">
      {error.message || "An unexpected error occurred"}
    </p>
    <button
      onClick={resetErrorBoundary}
      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
    >
      Try Again
    </button>
  </div>
);

// Route configuration for better maintainability
const routes = [
  { path: "/", component: Dashboard, protected: true },
  { path: "/analytics", component: Analytics, protected: true },
  { path: "/vessels", component: VesselRegistration, protected: true },
  { path: "/owners", component: OwnerManagement, protected: true },
  { path: "/map", component: MapView, protected: true },
  { path: "/search", component: Search, protected: true },
  { path: "/auth", component: AuthPage, protected: false },
];

function Router() {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => window.location.reload()}
    >
      <Suspense fallback={<LoadingSpinner />}>
        <Switch>
          {routes.map(
            ({ path, component: Component, protected: isProtected }) =>
              isProtected ? (
                <ProtectedRoute key={path} path={path} component={Component} />
              ) : (
                <Route key={path} path={path} component={Component} />
              )
          )}
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => window.location.reload()}
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
