import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  PORTAL_URL, SESI_DITOLAK, TANPA_AKSES, decodeAuthFromToken, getStoredAuth, setStoredAuth, touchSession, type AuthUser,
} from "./lib/api";
import DashboardPage from "./pages/DashboardPage";

function redirectToPortalLogin() {
  const here = window.location.href.split("#")[0];
  // Sengaja ke root, bukan /login: Portal tidak pakai router - dia menampilkan
  // form login di path apapun selama belum ada sesi. Root selalu ada, jadi ini
  // nggak bergantung pada SPA-fallback si static host.
  window.location.href = `${PORTAL_URL}/?redirect=${encodeURIComponent(here)}`;
}

/** Kalau baru saja di-bounce balik dari Portal, tokennya ada di URL fragment. */
function consumeTokenFromUrl(): AuthUser | null {
  const hash = window.location.hash;
  if (!hash.startsWith("#token=")) return null;
  const auth = decodeAuthFromToken(decodeURIComponent(hash.slice("#token=".length)));
  if (auth) history.replaceState(null, "", window.location.pathname + window.location.search);
  return auth;
}

export default function App() {
  const [auth, setAuth] = useState<AuthUser | null>(() => consumeTokenFromUrl() ?? getStoredAuth());

  useEffect(() => {
    if (auth) {
      setStoredAuth(auth);
      return;
    }
    redirectToPortalLogin();
  }, [auth]);

  const [tanpaAkses, setTanpaAkses] = useState(false);

  useEffect(() => {
    // Sesi ditolak: kosongkan, lalu effect di atas mengantar ke login Portal.
    const ditolak = () => {
      setStoredAuth(null);
      setAuth(null);
    };
    const tertutup = () => setTanpaAkses(true);
    window.addEventListener(SESI_DITOLAK, ditolak);
    window.addEventListener(TANPA_AKSES, tertutup);
    return () => {
      window.removeEventListener(SESI_DITOLAK, ditolak);
      window.removeEventListener(TANPA_AKSES, tertutup);
    };
  }, []);

  useEffect(() => {
    if (!auth) return;
    touchSession();
    const interval = setInterval(touchSession, 30_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") touchSession();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [auth]);

  function onLogout() {
    setStoredAuth(null);
    setAuth(null);
    window.location.href = PORTAL_URL;
  }

  if (!auth) {
    return null;
  }

  if (tanpaAkses) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold" style={{ color: "var(--ink)" }}>
          Katalog Harga belum dibuka untuk akunmu
        </h1>
        <p className="mt-2 text-slate-600">
          Kamu masuk sebagai {auth.username}. Minta admin mencentang Katalog Harga di Portal, bagian Kelola akses.
        </p>
        <a href={PORTAL_URL} className="btn btn-primary btn-md mt-6">
          Kembali ke Portal
        </a>
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardPage auth={auth} onLogout={onLogout} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
