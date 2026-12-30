import { useDemo } from "./demo/store";
import { lazy, Suspense, useEffect, Component, ReactNode } from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { updatePageMetadata } from "./demo/metadata";
import { useAuthStore } from "./context/authStore";
import { useAccountSession } from "./components/AccountSession";
import { useAccount, loadAccount, clearAccount } from "./data/accountStore";
import PrivacyPage from "./pages/PrivacyPage";
import Layout from "./components/Layout";
import LoadingSkeleton from "./components/LoadingSkeleton";
const Login = lazy(() => import("./pages/auth/LoginPage"));
const Callback = lazy(() => import("./pages/auth/CallbackPage"));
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
const Onboarding = lazy(() => import("./pages/OnboardingPage"));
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
          The workspace could not load. Your saved data is still on this device.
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
  const auth = useAuthStore();
  const account = useAccount();
  if (!auth.ready)
    return (
      <div className="loading-screen" role="status">
        <p>Checking your session…</p>
        <Link to="/login">Open sign in or explore the guest preview</Link>
      </div>
    );
  if (
    auth.isAuthenticated &&
    auth.token !== "local-demo" &&
    (!account.loaded || account.owner !== auth.user?.id)
  )
    return (
      <div className="empty-state">
        <h1>Opening your workspace</h1>
        {account.error ? (
          <>
            <p role="alert">{account.error}</p>
            <button
              className="button primary"
              onClick={() => void loadAccount(String(auth.user!.id), true)}
            >
              Try again
            </button>
            <button
              className="button secondary"
              onClick={() => {
                clearAccount();
                auth.login(
                  { id: 1, email: "", name: useDemo.getState().name },
                  "local-demo",
                );
              }}
            >
              Explore guest preview
            </button>
            <p>
              Your private records stay in your account. Preview changes are
              stored only on this device.
            </p>
            <Link to="/login">Back to sign in</Link>
          </>
        ) : (
          <LoadingSkeleton />
        )}
      </div>
    );
  return auth.isAuthenticated ? (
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
  useAccountSession();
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
          "/onboarding": "Your starting point",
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
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />
          <Route path="/auth/callback" element={<Callback />} />
          <Route element={<Protected />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/daily-log" element={<Journal />} />
            <Route path="/products" element={<Products />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/onboarding" element={<Onboarding />} />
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
