import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, FileText, LayoutGrid, LogOut, Package, Scale, Search, TrendingUp, Upload } from "lucide-react";
import {
  api,
  PORTAL_URL,
  type AuthUser,
  type CatalogRow,
  type CatalogStats,
  type FilterOptions,
} from "../lib/api";
import { TAMPILKAN } from "../lib/tampilan";
import EditableCatalogTable from "../components/EditableCatalogTable";
import DockingImportPanel from "../components/DockingImportPanel";
import RepairListImportPanel from "../components/RepairListImportPanel";
import MaterialCatalogPanel from "../components/MaterialCatalogPanel";
import AhspPanel from "../components/AhspPanel";
import BiayaDockingPanel from "../components/BiayaDockingPanel";
import HargaWajarPanel from "../components/HargaWajarPanel";
import PilihBerkas from "../components/PilihBerkas";
// recharts itu dependensi terbesar di app ini (~100 kB gzip). Tab Analitik bukan
// tampilan awal, jadi di-lazy supaya recharts tidak ikut di bundle pertama.
const AnalitikPanel = lazy(() => import("../components/AnalitikPanel"));
import logoFull from "../assets/logo-full.png";
import logoIcon from "../assets/logo-icon.png";

type Props = { auth: AuthUser; onLogout: () => void };

type Tab = "view" | "harga" | "material" | "ahsp" | "analitik" | "biaya" | "import";

const emptyFilters: Record<string, string> = {
  perusahaan: "Semua",
  kapal: "Semua",
  jenis: "Semua",
  kategori: "Semua",
  tahun: "Semua",
  tipe: "Semua",
  search: "",
};

export default function DashboardPage({ auth, onLogout }: Props) {
  const [tab, setTab] = useState<Tab>("view");
  const [filters, setFilters] = useState(emptyFilters);
  const [filterOpts, setFilterOpts] = useState<FilterOptions | null>(null);
  const [rows, setRows] = useState<CatalogRow[]>([]);
  const [stats, setStats] = useState<CatalogStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [importMsg, setImportMsg] = useState("");
  const [importMode, setImportMode] = useState<"docking" | "repair" | "flat">("docking");

  const queryParams = useMemo(
    () => ({
      perusahaan: filters.perusahaan,
      kapal: filters.kapal,
      jenis: filters.jenis,
      kategori: filters.kategori,
      tahun: filters.tahun,
      tipe: filters.tipe,
      search: filters.search || undefined,
    }),
    [filters],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        api.catalog(auth.token, queryParams),
        api.stats(auth.token, queryParams),
      ]);
      setRows(data);
      setStats(st);
    } finally {
      setLoading(false);
    }
  }, [auth.token, queryParams]);

  useEffect(() => {
    api
      .filters(auth.token, queryParams)
      .then((opts) => {
        setFilterOpts(opts);
        // kalau value yang lagi dipilih sekarang nggak ada lagi di opsi baru (karena filter lain
        // udah mempersempit), reset ke "Semua" - tapi cuma setState kalau BENERAN ada yang berubah,
        // supaya nggak bikin infinite loop (objek baru tiap render -> effect jalan lagi -> ...)
        setFilters((prev) => {
          let changed = false;
          const next = { ...prev };
          (Object.keys(opts) as (keyof FilterOptions)[]).forEach((key) => {
            if (prev[key] !== "Semua" && !opts[key].includes(prev[key])) {
              next[key] = "Semua";
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      })
      .catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.token, queryParams]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function onImport(file: File) {
    setImportMsg("");
    try {
      const preview = await api.importFile(auth.token, file, true);
      if (!preview.valid) {
        setImportMsg("File tidak valid");
        return;
      }
      const saved = await api.importFile(auth.token, file, false);
      setImportMsg(`Berhasil import ${saved.saved ?? 0} baris.`);
      await refresh();
    } catch (e) {
      setImportMsg(e instanceof Error ? e.message : "Import gagal");
    }
  }

  const navItems: { key: Tab; label: string; icon: typeof LayoutGrid }[] = [
    { key: "view", label: "Dashboard & Data", icon: LayoutGrid },
    // Tepat di bawah katalog: dibuka sambil menyusun penawaran, untuk item yang harganya
    // tidak diingat. Terbuka untuk semua yang login, sama seperti endpoint-nya.
    ...(TAMPILKAN.hargaWajar ? [{ key: "harga" as const, label: "Harga Wajar", icon: Scale }] : []),
    { key: "material", label: "Katalog Material", icon: Package },
    // Struktur Biaya (AHSP) disembunyikan 27 Oktober 2026 atas permintaan Lutfi. AhspPanel,
    // endpoint /ahsp, dan datanya tetap ada. Membukanya lagi = kembalikan baris ini, khusus
    // admin (seluruh /ahsp memakai require_admin):
    //   ...(auth.role === "admin" ? [{ key: "ahsp" as Tab, label: "Struktur Biaya", icon: Calculator }] : []),
    { key: "analitik", label: "Analitik", icon: TrendingUp },
    { key: "biaya", label: "Biaya Docking", icon: FileText },
    { key: "import", label: "Import Excel", icon: Upload },
  ];
  const judulTab = navItems.find((n) => n.key === tab)?.label ?? "";

  const importModes: { key: typeof importMode; label: string }[] = [
    { key: "docking", label: "Laporan Docking" },
    { key: "repair", label: "Repair List / Rincian" },
    ...(TAMPILKAN.imporFormatRapi ? [{ key: "flat" as const, label: "Format Rapi" }] : []),
  ];

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col text-white" style={{ background: "var(--ink)" }}>
        <div className="border-b border-white/10 px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
              <img src={logoIcon} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight">DUKUH RAYA</p>
              <p className="text-xs text-slate-400">Docking Repair Pricing</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3 text-sm">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                tab === key ? "font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
              style={tab === key ? { background: "var(--marine)" } : undefined}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4 text-xs text-slate-300">
          <p className="font-semibold text-white">{auth.username.toUpperCase()}</p>
          <p className="opacity-70">{auth.role}</p>
          {/* Pindah app tanpa mengakhiri sesi - beda dari Logout di bawahnya. */}
          <button
            type="button"
            onClick={() => {
              window.location.href = PORTAL_URL;
            }}
            className="btn btn-sm mt-3 w-full justify-center text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={13} />
            Kembali ke Portal
          </button>
          <button type="button" onClick={onLogout} className="btn btn-danger-solid btn-sm mt-1.5 w-full justify-center">
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </aside>

      {/* min-w-0: anak flex defaultnya tidak boleh lebih sempit dari isinya yang terlebar. Tanpa
          ini satu grafik selebar 650px memaksa seluruh halaman bergeser ke samping di layar
          sempit; dengan ini grafik mengecil dan tabel menggulir di dalam kotaknya sendiri. */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Tinggi dikunci setinggi versi yang ada kotak carinya, supaya halaman tidak melompat
            2px waktu pindah ke tab yang tidak punya kotak cari. */}
        <header className="flex min-h-[71px] items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <img src={logoFull} alt="PT Dukuh Raya Shipyard" className="h-9 w-auto" />
            <span className="h-8 w-px bg-slate-200" />
            <h1 className="font-display text-lg font-bold text-slate-900">{judulTab}</h1>
          </div>
          {/* Kotak ini cuma menyaring tabel katalog jasa. Dulu dia tampil di semua tab, jadi
              di Katalog Material ada dua kotak cari dan yang di atas diam-diam menyaring tab lain. */}
          {tab === "view" && (
            <div className="relative w-72">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Cari uraian / kategori pekerjaan..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-100"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              />
            </div>
          )}
        </header>

        <main className="flex-1 p-6">
          {stats && tab === "view" && (
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard title="Total Item" value={String(stats.total_item)} accent />
              <KpiCard title="Total Klien" value={String(stats.total_klien)} />
              <KpiCard title="Total Kapal" value={String(stats.total_kapal)} />
              <KpiCard title="Tahun Referensi" value={String(stats.total_tahun)} />
            </div>
          )}

          {filterOpts && tab === "view" && (
            <>
              <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
                <FilterSelect
                  label="Klien"
                  value={filters.perusahaan}
                  options={filterOpts.perusahaan}
                  onChange={(v) => setFilters((f) => ({ ...f, perusahaan: v }))}
                />
                <FilterSelect
                  label="Kapal"
                  value={filters.kapal}
                  options={filterOpts.kapal}
                  onChange={(v) => setFilters((f) => ({ ...f, kapal: v }))}
                />
                <FilterSelect
                  label="Jenis Kapal"
                  value={filters.jenis}
                  options={filterOpts.jenis}
                  onChange={(v) => setFilters((f) => ({ ...f, jenis: v }))}
                />
                <FilterSelect
                  label="Kategori"
                  value={filters.kategori}
                  options={filterOpts.kategori}
                  onChange={(v) => setFilters((f) => ({ ...f, kategori: v }))}
                />
                <FilterSelect
                  label="Tahun"
                  value={filters.tahun}
                  options={filterOpts.tahun}
                  onChange={(v) => setFilters((f) => ({ ...f, tahun: v }))}
                />
                <FilterSelect
                  label="Tipe"
                  value={filters.tipe}
                  options={filterOpts.tipe}
                  onChange={(v) => setFilters((f) => ({ ...f, tipe: v }))}
                />
              </div>

              <EditableCatalogTable
                token={auth.token}
                rows={rows}
                filterOpts={filterOpts}
                loading={loading}
                onChanged={refresh}
              />
            </>
          )}

          {tab === "harga" && <HargaWajarPanel auth={auth} />}

          {tab === "material" && <MaterialCatalogPanel auth={auth} />}

          {tab === "ahsp" && <AhspPanel auth={auth} />}

          {tab === "analitik" && (
            <Suspense fallback={<p className="p-8 text-center text-slate-500">Memuat analitik...</p>}>
              <AnalitikPanel auth={auth} />
            </Suspense>
          )}

          {tab === "biaya" && <BiayaDockingPanel token={auth.token} />}

          {tab === "import" && (
            <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              {/* Bentuknya sama dengan pilihan Bahan/Upah/Alat di Katalog Material: satu
                  pilihan aktif dari beberapa, bukan tiga tombol aksi yang berdiri sendiri. */}
              <div className="mb-6 inline-flex flex-wrap rounded-lg border border-slate-300 bg-white p-0.5">
                {importModes.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setImportMode(m.key)}
                    aria-pressed={importMode === m.key}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                      importMode === m.key ? "text-white" : "text-slate-600 hover:text-slate-900"
                    }`}
                    style={importMode === m.key ? { background: "var(--marine)" } : undefined}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {importMode === "docking" ? (
                <>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Import file laporan "REALISASI BIAYA DOCKING"
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Otomatis pisah baris ke <strong>Induk</strong> vs <strong>Addendum</strong> berdasarkan kata
                    "tambahan" di kolom Keterangan. Preview dulu sebelum simpan - baris yang meragukan ditandai
                    dan bisa diedit manual.
                  </p>
                  <div className="mt-6">
                    <DockingImportPanel token={auth.token} onImported={refresh} />
                  </div>
                </>
              ) : importMode === "repair" ? (
                <>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Import file "REPAIR LIST" / "RINCIAN"
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Dokumen kesepakatan di <strong>awal</strong> pekerjaan — beda dari Laporan Docking yang
                    lahir di akhir. Seksi angka romawi jadi kategori, baris induk yang tidak berharga jadi
                    konteks, dan jumlah semua baris dicocokkan otomatis dengan angka{" "}
                    <strong>JUMLAH</strong> di berkas sebelum apa pun disimpan.
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Tahun tidak ada di berkas repair list — isi manual di layar pratinjau.
                  </p>
                  <div className="mt-6">
                    <RepairListImportPanel token={auth.token} onImported={refresh} />
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Import otomatis dari Excel / CSV (kolom rapi)
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Kolom wajib: <strong>Uraian Pekerjaan</strong>, plus <strong>Nama Kapal</strong> dan{" "}
                    <strong>Tahun</strong> (boleh diisi sama di setiap baris).
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Satu berkas = <strong>satu kapal, satu tahun</strong>. Berkas yang memuat lebih dari satu
                    akan ditolak dengan menyebut kapalnya — sebelumnya berkas seperti itu tetap diproses dan
                    semua barisnya tercatat atas nama kapal yang kebetulan muncul paling atas.
                  </p>
                  <div className="mt-6">
                    <PilihBerkas terima={[".xlsx", ".xls", ".csv"]} onPilih={(f) => void onImport(f)} />
                  </div>
                  {importMsg && <p className="mt-4 text-sm text-slate-700">{importMsg}</p>}
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function KpiCard({ title, value, accent }: { title: string; value: string; accent?: boolean }) {
  return (
    <div
      className="rounded-xl border border-slate-200 p-5 shadow-sm"
      style={accent ? { background: "var(--marine)" } : { background: "white" }}
    >
      <p className={`text-xs font-semibold uppercase tracking-wide ${accent ? "text-blue-100" : "text-slate-500"}`}>
        {title}
      </p>
      <p className={`mt-2 font-display text-3xl font-bold ${accent ? "text-white" : "text-slate-900"}`}>{value}</p>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      {label}
      <select
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-blue-100"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
