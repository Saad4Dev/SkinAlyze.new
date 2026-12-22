import { useIsDemo } from "../data/workspace";
import { useAccount } from "../data/accountStore";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ScanFace,
  CalendarDays,
  FlaskConical,
  BarChart3,
  Target,
  Sparkles,
  Settings,
  Menu,
  X,
  ArrowUpRight,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { Brand } from "./Brand";
import Walkthrough from "./Walkthrough";
import PreviewNotifications from "./PreviewNotifications";
import { Reveal } from "../demo/motion";
import { profileInitials, useWorkspace as useDemo } from "../data/workspace";
const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/analysis", label: "Skin analysis", icon: ScanFace },
  { to: "/daily-log", label: "Daily journal", icon: CalendarDays },
  { to: "/products", label: "My products", icon: FlaskConical },
  { to: "/analytics", label: "Insights & progress", icon: BarChart3 },
  { to: "/goals", label: "Skin goals", icon: Target },
  { to: "/recommendations", label: "For you", icon: Sparkles },
];
export default function Layout() {
  const isDemo = useIsDemo();
  const account = useAccount();
  const [tour, setTour] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(
    () => window.matchMedia("(max-width:760px)").matches,
  );
  const sidebar = useRef<HTMLElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(max-width:760px)");
    const update = () => setMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!open || !mobile) return;
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open, mobile]);
  const name = useDemo((state) => state.name);
  const workspace = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const location = useLocation();
  useLayoutEffect(() => {
    for (const container of [
      document.scrollingElement,
      workspace.current,
      main.current,
      sidebar.current,
    ]) {
      container?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [location.pathname]);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {tour && <Walkthrough onClose={() => setTour(false)} />}
      <aside
        id="workspace-navigation"
        ref={(element) => {
          sidebar.current = element;
          if (element) element.inert = mobile && !open;
        }}
        className={`sidebar ${open ? "open" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (e.key === "Tab" && open && mobile) {
            const nodes =
              sidebar.current?.querySelectorAll<HTMLElement>("a[href],button");
            if (!nodes?.length) return;
            const first = nodes[0],
              last = nodes[nodes.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button mobile-only"
            aria-label="Close navigation"
            ref={closeButton}
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <nav aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className="nav-item tour-trigger"
            onClick={() => {
              setOpen(false);
              setTour(true);
            }}
          >
            <Compass size={19} />
            Guided tour
          </button>
          <NavLink
            className="nav-item"
            to="/profile"
            onClick={() => setOpen(false)}
          >
            <Settings size={19} />
            Settings & profile
          </NavLink>
          <Link
            to="/profile"
            className="user-card"
            onClick={() => setOpen(false)}
          >
            <span className="avatar">{profileInitials(name)}</span>
            <span>
              <strong>{name}</strong>
              <small>{isDemo ? "Preview Workspace" : "Private account"}</small>
            </span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </aside>
      {open && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="workspace" ref={workspace}>
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-only"
              aria-label="Open navigation"
              aria-expanded={open}
              aria-controls="workspace-navigation"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span>Workspace</span>
            <span className="slash">/</span>
            <strong>
              {navigation.find((x) => x.to === location.pathname)?.label ||
                (location.pathname === "/onboarding"
                  ? "Your starting point"
                  : "My profile")}
            </strong>
          </div>
          <div className="topbar-right">
            {isDemo && <PreviewNotifications />}
            <time
              className="topbar-date"
              dateTime={new Date().toLocaleDateString("en-CA")}
            >
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "long",
                day: "numeric",
              })}
            </time>
            <Link
              to="/profile"
              className="avatar small"
              aria-label="Open profile"
            >
              {profileInitials(name)}
            </Link>
          </div>
        </header>
        <main ref={main} id="main" key={location.pathname}>
          {isDemo ? (
            <p className="workspace-status">
              Guest preview · Sample data · Changes saved on this device.{" "}
              <Link to="/register">Create a private account</Link>
            </p>
          ) : (
            <div aria-live="polite">
              {account.pending > 0 && (
                <p className="workspace-status" role="status">
                  Saving to your account…
                </p>
              )}
              {account.error && (
                <p className="workspace-status error" role="alert">
                  {account.error} Your last confirmed records are shown.
                </p>
              )}
            </div>
          )}
          <fieldset
            className="workspace-fieldset"
            disabled={!isDemo && account.pending > 0}
          >
            <Reveal>
              <Outlet />
            </Reveal>
          </fieldset>
        </main>
        <footer>
          <span>SkinAlyze · Your personal skincare tracker.</span>
          <span>
            <ShieldCheck size={13} />{" "}
            {isDemo
              ? "Your data stays on this device"
              : "Private account storage"}{" "}
            · <Link to="/privacy">Privacy</Link>
          </span>
        </footer>
      </div>
    </div>
  );
}
