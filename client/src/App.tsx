
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import LoginPage from "./pages/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import ChannelsPage from "./pages/admin/Channels";
import MoviesPage from "./pages/admin/Movies";
import SeriesPage from "./pages/admin/Series";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />

      {/* Protected Routes for Admin */}
      <Route path="/admin">
        <ProtectedRoute adminOnly>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/channels">
        <ProtectedRoute adminOnly>
          <ChannelsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/movies">
        <ProtectedRoute adminOnly>
          <MoviesPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/series">
        <ProtectedRoute adminOnly>
          <SeriesPage />
        </ProtectedRoute>
      </Route>

      {/* Protected Routes for Home - require login but no admin role */}
      <Route path="/">
        <ProtectedRoute>
          <Home />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <Router />
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
