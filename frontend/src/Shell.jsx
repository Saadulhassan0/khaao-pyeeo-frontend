import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "./context/useAuth";
import Bell from "./Bell";
import "./styles/shell.css";
import { dashboard } from "./dashboard";
export default function Shell() {
  const { user } = useAuth();
  const location = useLocation();
  const [active, setActive] = useState({});
  const panel = active.key === location.key ? active.panel : "";
  const show = (value) => setActive({ key: location.key, panel: value });
  const drawer = panel === "menu";
  const inside = /^\/(admin|corporate|customer|customize)(\/|$)/.test(location.pathname);
  useEffect(() => {
    const reset = () => setActive({});
    const key = (e) => {
      if (e.key === "Escape") reset();
    };
    const click = (e) => {
      if (e.target.closest("a,.admin-logout,.customer-logout")) reset();
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", click);
    document.body.classList.toggle("kp-open", drawer);
    return () => {
      document.body.classList.remove("kp-open");
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, [drawer]);
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("record");
    const target = id ? "record-" + id : location.hash.slice(1);
    if (!target) {
      if (!window.history.state?.idx || location.key !== "default") window.scrollTo(0, 0);
      return;
    }
    const find = () => {
      const el = document.getElementById(target);
      if (el) {
        el.scrollIntoView({ block: "center" });
        if (id) el.animate?.([{outline:"3px solid #a84e22"},{outline:"3px solid transparent"}],1800);
        observer.disconnect();
      }
    };
    const observer = new MutationObserver(find);
    observer.observe(document.body, { childList: true, subtree: true });
    find();
    const end = setTimeout(() => observer.disconnect(), 65000);
    return () => {
      clearTimeout(end);
      observer.disconnect();
    };
  }, [location]);
  return (
    <>
      {panel && <button className="kp-shade" onClick={() => show("")} aria-label="Dismiss" />}
      <header className={"kp-bar " + (!inside ? "kp-public" : "")}>
        <button
          className="kp-menu"
          aria-label="Toggle navigation"
          aria-expanded={drawer}
          onClick={() => show(drawer ? "" : "menu")}
        >
          {drawer ? <X /> : <Menu />}
        </button>
        <Link to="/" className="kp-title">
          KHAAO PYEEO
        </Link>
        {user && (
          <Bell
            key={user._id || user.email}
            open={panel === "bell"}
            toggle={() => show(panel === "bell" ? "" : "bell")}
          />
        )}
      </header>
      {!inside && drawer && (
        <nav className="kp-links">
          <Link to="/">Home</Link>
          <Link to="/plans">Meal plans</Link>
          {user ? (
            <Link to={dashboard(user)}>Dashboard</Link>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
          {user?.role !== "admin" && <Link to="/customize">Customize a plan</Link>}
          <Link to="/#about">About us</Link>
          <Link to="/#contact">Contact</Link>
        </nav>
      )}
    </>
  );
}
