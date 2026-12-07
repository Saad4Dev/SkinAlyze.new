import { lazy, Suspense, useEffect, Component, ReactNode } from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { updatePageMetadata } from "./demo/metadata";
import { useAuthStore } from "./context/authStore";
import Layout from "./components/Layout";
const Login = lazy(() => import("./pages/auth/LoginPage"));
const Dashboard = lazy(() => import("./pages/DashboardPage"));
const Analysis = lazy(() => import("./pages/AnalysisPage"));
const Journal = lazy(() => import("./pages/dailylog/DailyLogPage"));
const Products = lazy(() => import("./pages/products/ProductsPage"));
const Analytics = lazy(() => import("./pages/analytics/AnalyticsPage"));
const Goals = lazy(() => import("./pages/goals/GoalsPage"));
const Recommendations = lazy(
  () => import("./pages/recommendations/RecommendationsPage"),
);
const Profile = lazy(() => import("./pages/ProfilePage"));
class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="empty-state">
        <h1>Let’s take a fresh look.</h1>
        <p>
          The workspace could not load. Your saved demo data is still on this
          device.
        </p>
        <button
          className="button primary"
          onClick={() => window.location.reload()}
        >
          Reload workspace
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function Protected() {
  const location = useLocation();
  return useAuthStore((s) => s.isAuthenticated) ? (
    <Layout />
  ) : (
    <Navigate
      to="/login"
      replace
      state={{ from: location.pathname + location.search + location.hash }}
    />
  );
}
function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const name =
      (
        {
          "/": "Overview",
          "/analysis": "Skin analysis",
          "/daily-log": "Daily journal",
          "/products": "My products",
          "/analytics": "Insights",
          "/goals": "Skin goals",
          "/recommendations": "For you",
          "/profile": "My profile",
          "/login": "Welcome",
          "/register": "Get started",
        } as Record<string, string>
      )[location.pathname] || "Your workspace";
    document.title = `${name} · SkinAlyze`;
    updatePageMetadata(location.pathname);
  }, [location.pathname]);
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="loading-screen" role="status">
            <span className="spinner" />
            Preparing your skin space…
          </div>
        }
      >
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />
          <Route element={<Protected />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/daily-log" element={<Journal />} />
            <Route path="/products" element={<Products />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/onboarding" element={<Profile />} />
            <Route
              path="*"
              element={
                <section className="empty-state">
                  <h1>A little off the path.</h1>
                  <p>
                    This page doesn’t exist. Your skin space is just one click
                    away.
                  </p>
                  <Link className="button primary" to="/">
                    Back to overview
                  </Link>
                </section>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
export default App;
