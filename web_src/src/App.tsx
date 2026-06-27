import React, { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
  useLocation,
} from "react-router-dom";

// Lazy-loaded page components
const HomePage = lazy(() => import("./pages/HomePage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const CanvasPage = lazy(() => import("./pages/CanvasPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const SetupPage = lazy(() => import("./pages/SetupPage"));

// ---------------------------------------------------------------------------
// LegacyCanvasRedirect
// Redirects legacy canvas URLs of the form /canvas/:id to the new route.
// ---------------------------------------------------------------------------
export function LegacyCanvasRedirect(): React.ReactElement | null {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();

  if (!id) {
    return <Navigate to="/" replace />;
  }

  const newPath = `/org/default/canvas/${id}${location.search}${location.hash}`;
  return <Navigate to={newPath} replace />;
}

// ---------------------------------------------------------------------------
// SetupGuard
// Ensures the application has been set up before rendering children.
// ---------------------------------------------------------------------------
interface SetupGuardProps {
  children: React.ReactNode;
}

export function SetupGuard({ children }: SetupGuardProps): React.ReactElement {
  // In a real implementation this would check setup state from a store/API.
  const isSetupComplete = true;

  if (!isSetupComplete) {
    return (
      <Suspense fallback={<div>Loading setup...</div>}>
        <SetupPage />
      </Suspense>
    );
  }

  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// OrganizationScope
// Provides organization-level context to child routes.
// ---------------------------------------------------------------------------
interface OrganizationScopeProps {
  children: React.ReactNode;
}

export function OrganizationScope({
  children,
}: OrganizationScopeProps): React.ReactElement {
  const { orgSlug } = useParams<{ orgSlug: string }>();

  if (!orgSlug) {
    return <Navigate to="/" replace />;
  }

  // In a real implementation this would set org context via a provider.
  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// PageObservabilityScope
// Wraps pages with observability tooling (analytics, error boundaries, etc.).
// ---------------------------------------------------------------------------
interface PageObservabilityScopeProps {
  children: React.ReactNode;
  pageName?: string;
}

export function PageObservabilityScope({
  children,
  pageName,
}: PageObservabilityScopeProps): React.ReactElement {
  React.useEffect(() => {
    if (pageName) {
      // In a real implementation this would report the page view.
      // analytics.page(pageName);
    }
  }, [pageName]);

  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// AppRouter
// Defines all application routes.
// ---------------------------------------------------------------------------
export function AppRouter(): React.ReactElement {
  return (
    <Routes>
      {/* Root */}
      <Route
        path="/"
        element={
          <PageObservabilityScope pageName="home">
            <Suspense fallback={<div>Loading...</div>}>
              <HomePage />
            </Suspense>
          </PageObservabilityScope>
        }
      />

      {/* Legacy canvas redirect */}
      <Route path="/canvas/:id" element={<LegacyCanvasRedirect />} />

      {/* Organization-scoped routes */}
      <Route
        path="/org/:orgSlug/*"
        element={
          <SetupGuard>
            <OrganizationScope>
              <OrgRoutes />
            </OrganizationScope>
          </SetupGuard>
        }
      />

      {/* 404 */}
      <Route
        path="*"
        element={
          <PageObservabilityScope pageName="not-found">
            <Suspense fallback={<div>Loading...</div>}>
              <NotFoundPage />
            </Suspense>
          </PageObservabilityScope>
        }
      />
    </Routes>
  );
}

// ---------------------------------------------------------------------------
// OrgRoutes
// Nested routes rendered inside OrganizationScope.
// ---------------------------------------------------------------------------
function OrgRoutes(): React.ReactElement {
  return (
    <Routes>
      <Route
        path="dashboard"
        element={
          <PageObservabilityScope pageName="dashboard">
            <Suspense fallback={<div>Loading...</div>}>
              <DashboardPage />
            </Suspense>
          </PageObservabilityScope>
        }
      />
      <Route
        path="canvas/:id"
        element={
          <PageObservabilityScope pageName="canvas">
            <Suspense fallback={<div>Loading...</div>}>
              <CanvasPage />
            </Suspense>
          </PageObservabilityScope>
        }
      />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}

// ---------------------------------------------------------------------------
// App
// Root application component.
// ---------------------------------------------------------------------------
export function App(): React.ReactElement {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;
