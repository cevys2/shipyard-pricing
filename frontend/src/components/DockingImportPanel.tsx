import { useState } from "react";
import { CheckCircle2, Plus, Repeat, Trash2 } from "lucide-react";
import { api, formatRp, type DockingImportPreview, type FilterOptions } from "../lib/api";
import { rapikanHeader } from "../lib/nama";
import PilihBerkas from "./PilihBerkas";
import PeringatanPerusahaanKosong from "./PeringatanPerusahaanKosong";

type Props = {
  token: string;
  onImported: () => void;
};

type EditRow = {
  key: string;
  kategori: string;
  uraian: string;
  volume: number | null;
  satuan: string;
  harga: number;
  keterangan: string;
  induk: string;
  /** False kalau kolom Jumlah baris ini kosong di berkasnya (baris "Included", tarif
   *  bersyarat). Barisnya tetap disimpan, cuma tidak ikut total di bawah tabel. */
  ikutJumlah: boolean;
};

let counter = 0;
function newKey() {
  counter += 1;
  return `new-${Date.now()}-${counter}`;
}

function fromParsed(items: DockingImportPreview["induk"]): EditRow[] {
  return items.map((it) => ({
    key: `p-${it.row}`,
    kategori: it.kategori || "-",
    uraian: it.uraian,
    volume: it.volume,
    satuan: it.satuan ?? (it.volume_satuan === "-" ? "" : it.volume_satuan),
    harga: it.harga,
    keterangan: it.keterangan || "",
    induk: it.induk_uraian || "",
    ikutJumlah: it.ikut_jumlah ?? true,
  }));
}

const emptyRow = (): EditRow => ({
  key: newKey(),
  kategori: "-",
  uraian: "",
  volume: 1,
  satuan: "",
  harga: 0,
  keterangan: "",
  induk: "",
  // Baris tambahan manual: orangnya sendiri yang mengetik harganya, jadi dianggap ikut.
  ikutJumlah: true,
});

/** Nilai satu baris. Volume kosong dihitung 1 x harga, sama dengan sisi backend. */
const nilaiBaris = (r: EditRow) => (r.volume ?? 1) * (r.harga || 0);

/** Total yang sama dengan TOTAL di berkas: cuma baris yang di berkasnya punya angka Jumlah.
 *  Aturannya dari backend (`ikut_jumlah`, docking_parser.py) -- di sini tidak ditebak ulang. */
const totalIkut = (rows: EditRow[]) => rows.filter((r) => r.ikutJumlah).reduce((s, r) => s + nilaiBaris(r), 0);

export default function DockingImportPanel({ token, onImported }: Props) {
  const [sheetName, setSheetName] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [header, setHeader] = useState({ nama_perusahaan: "", nama_kapal: "", tahun: "" });
  /** Nama kapal/perusahaan yang sudah tersimpan, untuk `rapikanHeader`. */
  const [namaAda, setNamaAda] = useState<FilterOptions | null>(null);
  const [induk, setInduk] = useState<EditRow[] | null>(null);
  const [addendum, setAddendum] = useState<EditRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  /** Jumlah baris yang sedang disimpan; 0 kalau bukan sedang menyimpan. Dipisah dari
   * `loading` supaya pesannya bisa menyebut angka dan peringatan jangan-tutup-halaman,
   * bukan cuma "Memproses..." yang sama untuk baca berkas maupun menulis ke database. */
  const [menyimpan, setMenyimpan] = useState(0);
  const [error, setError] = useState("");
  const [resultMsg, setResultMsg] = useState("");

  async function handleFile(file: File) {
    setLoading(true);
    setError("");
    setResultMsg("");
    setInduk(null);
    setAddendum(null);
    try {
      const [p, ada] = await Promise.all([api.dockingPreview(token, file), api.filters(token).catch(() => null)]);
      setSheetName(p.sheet_name);
      setWarnings(p.warnings);
      setNamaAda(ada);
      setHeader(
        rapikanHeader(
          { nama_perusahaan: p.detected_nama_perusahaan, nama_kapal: p.detected_nama_kapal, tahun: p.detected_tahun },
          ada,
        ),
      );
      setInduk(fromParsed(p.induk));
      setAddendum(fromParsed(p.addendum));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membaca file");
    } finally {
      setLoading(false);
    }
  }

  function updateRow(list: "induk" | "addendum", key: string, field: keyof EditRow, value: string | number | null) {
    const setter = list === "induk" ? setInduk : setAddendum;
    setter((prev) => (prev ? prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)) : prev));
  }

  function deleteRow(list: "induk" | "addendum", key: string) {
    const setter = list === "induk" ? setInduk : setAddendum;
    setter((prev) => (prev ? prev.filter((r) => r.key !== key) : prev));
  }

  function addRow(list: "induk" | "addendum") {
    const setter = list === "induk" ? setInduk : setAddendum;
    setter((prev) => [...(prev ?? []), emptyRow()]);
  }

  function moveRow(from: "induk" | "addendum", key: string) {
    const to = from === "induk" ? "addendum" : "induk";
    const fromSetter = from === "induk" ? setInduk : setAddendum;
    const toSetter = to === "induk" ? setInduk : setAddendum;
    // Barisnya diambil dari state render ini, BUKAN dari dalam updater setState: React
    // menjalankan updater belakangan (saat render berikutnya), jadi variabel yang diisi
    // di dalamnya masih kosong waktu dibaca di sini -- barisnya terhapus dari tabel asal
    // dan tidak pernah sampai ke tabel tujuan.
    const m = (from === "induk" ? induk : addendum)?.find((r) => r.key === key);
    if (!m) return;
    fromSetter((prev) => (prev ? prev.filter((r) => r.key !== key) : prev));
    toSetter((prev) => [...(prev ?? []), m]);
  }

  async function commit() {
    if (!induk || !addendum) return;
    if (!header.nama_kapal.trim() || !header.tahun.trim()) {
      setError("Nama Kapal dan Tahun wajib diisi sebelum simpan");
      return;
    }
    const invalidInduk = induk.some((r) => !r.uraian.trim() || !(r.harga > 0));
    const invalidAddendum = addendum.some((r) => !r.uraian.trim() || !(r.harga > 0));
    if (invalidInduk || invalidAddendum) {
      setError("Masih ada baris dengan Uraian kosong atau Harga 0 - benerin dulu di tabel di bawah sebelum konfirmasi.");
      return;
    }
    setLoading(true);
    setMenyimpan(induk.length + addendum.length);
    setError("");
    try {
      const toItems = (rows: EditRow[]) =>
        rows.map((r) => ({
          kategori_pekerjaan: r.kategori || "-",
          uraian_pekerjaan: r.uraian,
          // Kolom lama tetap diisi satuannya saja, persis seperti sebelum ada kolom
          // `volume` -- baris lama dan baris baru harus terlihat sama di layar katalog.
          volume_satuan: r.satuan || "-",
          harga_satuan: r.harga,
          volume: r.volume,
          satuan: r.satuan || null,
          keterangan: r.keterangan || null,
          induk_uraian: r.induk || null,
        }));
      const res = await api.dockingCommit(token, {
        nama_perusahaan: header.nama_perusahaan,
        nama_kapal: header.nama_kapal,
        tahun: header.tahun,
        induk_items: toItems(induk),
        addendum_items: toItems(addendum),
      });
      setResultMsg(`Berhasil simpan ${res.saved} baris (${induk.length} Induk, ${addendum.length} Addendum).`);
      setInduk(null);
      setAddendum(null);
      onImported();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    } finally {
      setLoading(false);
      setMenyimpan(0);
    }
  }

  const showPreview = induk !== null && addendum !== null;

  return (
    <div>
      <PilihBerkas terima={[".xlsx", ".xls"]} disabled={loading} onPilih={(f) => void handleFile(f)} />
      {loading && menyimpan === 0 && <p className="mt-3 text-sm text-slate-500">Memproses...</p>}
      {menyimpan > 0 && (
        <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm">
          <p className="font-medium text-slate-800">Menyimpan {menyimpan} baris...</p>
          <p className="mt-0.5 text-slate-600">
            Jangan tutup atau muat ulang halaman ini dulu. Kalau prosesnya terhenti, cek dulu
            tabelnya sebelum mencoba menyimpan lagi — sebagian data bisa jadi sudah masuk.
          </p>
        </div>
      )}
      {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
      {resultMsg && <p className="mt-3 text-sm text-green-700">{resultMsg}</p>}

      {showPreview && (
        <div className="mt-5">
          <p className="mb-2 text-xs text-slate-500">Sheet terbaca: {sheetName}</p>

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-slate-600">
              Perusahaan
              <input
                className={`mt-1 w-full rounded-lg border px-2 py-2 text-sm uppercase ${
                  header.nama_perusahaan.trim() ? "border-slate-300" : "border-amber-400 bg-amber-50"
                }`}
                value={header.nama_perusahaan}
                onChange={(e) => setHeader((h) => ({ ...h, nama_perusahaan: e.target.value }))}
                onBlur={() => setHeader((h) => rapikanHeader(h, namaAda))}
              />
              <PeringatanPerusahaanKosong nama={header.nama_perusahaan} />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Kapal *
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm uppercase"
                value={header.nama_kapal}
                onChange={(e) => setHeader((h) => ({ ...h, nama_kapal: e.target.value }))}
                onBlur={() => setHeader((h) => rapikanHeader(h, namaAda))}
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Tahun *
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
                value={header.tahun}
                onChange={(e) => setHeader((h) => ({ ...h, tahun: e.target.value }))}
              />
            </label>
          </div>

          {warnings.length > 0 && (
            <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3">
              <p className="mb-1 text-xs font-bold text-amber-800">
                {warnings.length} hal yang di-flag parser waktu baca file (nomor baris merujuk ke file Excel asli):
              </p>
              <ul className="max-h-32 list-disc overflow-auto pl-5 text-xs text-amber-800">
                {warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-slate-700">
            Cek tabel di bawah dulu. Kalau ada yang salah (harga, kategori, salah masuk Induk/Addendum, dll), edit
            langsung di sini - hapus baris, pindahin ke tabel sebelah, atau tambah baris manual. Baru klik{" "}
            <strong>Konfirmasi & Simpan</strong> kalau semuanya udah bener.
          </p>

          <EditTable
            title="Induk"
            rows={induk}
            onUpdate={(key, field, val) => updateRow("induk", key, field, val)}
            onDelete={(key) => deleteRow("induk", key)}
            onMove={(key) => moveRow("induk", key)}
            onAdd={() => addRow("induk")}
            moveLabel="Pindah ke Addendum"
            color="border-blue-200"
          />
          <div className="mt-5" />
          <EditTable
            title="Addendum"
            rows={addendum}
            onUpdate={(key, field, val) => updateRow("addendum", key, field, val)}
            onDelete={(key) => deleteRow("addendum", key)}
            onMove={(key) => moveRow("addendum", key)}
            onAdd={() => addRow("addendum")}
            moveLabel="Pindah ke Induk"
            color="border-purple-200"
          />

          <button
            type="button"
            disabled={loading}
            onClick={commit}
            className="btn btn-primary btn-md mt-5"
          >
            <CheckCircle2 size={15} />
            Konfirmasi & Simpan ({induk.length + addendum.length} baris)
          </button>
        </div>
      )}
    </div>
  );
}

function EditTable({
  title,
  rows,
  onUpdate,
  onDelete,
  onMove,
  onAdd,
  moveLabel,
  color,
}: {
  title: string;
  rows: EditRow[];
  onUpdate: (key: string, field: keyof EditRow, value: string | number | null) => void;
  onDelete: (key: string) => void;
  onMove: (key: string) => void;
  onAdd: () => void;
  moveLabel: string;
  color: string;
}) {
  // Kolom Keterangan cuma tampil kalau ada baris yang mengisinya. Di berkas seperti
  // "Docking DEAL KMP. PRATHITA IV" kolom KETERANGAN di Excel-nya kosong di seluruh 281
  // baris, jadi yang tersisa cuma kolom kosong yang memakan lebar dan mendesak Vol dan Sat
  // -- padahal Vol bisa berisi 6000 (ltr) dan angkanya terpotong spinner.
  //
  // Sengaja DISEMBUNYIKAN, bukan dihapus: kolom itu tidak mati. Dialah yang menentukan
  // sebuah baris masuk Addendum ('tambahan' di keterangan, docking_parser.py), dan di
  // repair list dia sering berisi catatan yang menjelaskan harganya. Begitu ada isinya
  // kolomnya muncul lagi -- termasuk di tabel Addendum, yang justru selalu punya isi.
  //
  // Dihitung per tabel, bukan sekali untuk keduanya: Induk boleh kehilangan kolomnya
  // sementara Addendum tetap menampilkannya.
  const adaKeterangan = rows.some((r) => r.keterangan.trim() !== "");

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <p className="text-sm font-bold text-slate-800">
          {title} ({rows.length} baris)
        </p>
        <button type="button" onClick={onAdd} className="btn btn-secondary btn-sm">
          <Plus size={13} />
          Tambah Baris Manual
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400">
          Tidak ada baris.
        </p>
      ) : (
        <div className={`max-h-80 overflow-auto rounded-lg border ${color} bg-white`}>
          <table className="min-w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-2 py-2">Kategori</th>
                <th className="min-w-[20rem] px-2 py-2">Uraian</th>
                <th className="px-2 py-2 w-24">Vol</th>
                <th className="px-2 py-2 w-24">Sat</th>
                <th className="px-2 py-2 text-right">Harga Satuan</th>
                <th className="px-2 py-2 text-right">Nilai</th>
                {adaKeterangan && <th className="px-2 py-2">Keterangan</th>}
                <th className="px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-t border-slate-100">
                  <td className="px-1 py-1">
                    <input className="cell-input" value={r.kategori} onChange={(e) => onUpdate(r.key, "kategori", e.target.value)} />
                  </td>
                  <td className="px-1 py-1">
                    <input className="cell-input" value={r.uraian} onChange={(e) => onUpdate(r.key, "uraian", e.target.value)} />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      className="cell-input text-right"
                      value={r.volume ?? ""}
                      onChange={(e) => onUpdate(r.key, "volume", e.target.value === "" ? null : Number(e.target.value))}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input className="cell-input" value={r.satuan} onChange={(e) => onUpdate(r.key, "satuan", e.target.value)} />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      className="cell-input text-right"
                      value={r.harga}
                      onChange={(e) => onUpdate(r.key, "harga", Number(e.target.value) || 0)}
                    />
                    {r.harga <= 0 && <span className="block text-[10px] text-red-500">harga wajib &gt; 0</span>}
                  </td>
                  <td
                    className={`px-2 py-2 text-right font-medium ${r.ikutJumlah ? "text-slate-700" : "text-slate-400"}`}
                    title={r.ikutJumlah ? undefined : "Kolom Jumlah baris ini kosong di berkas, jadi tidak ikut total"}
                  >
                    {formatRp(nilaiBaris(r))}
                    {!r.ikutJumlah && <span className="block text-[10px] font-normal">tidak dijumlah di berkas</span>}
                  </td>
                  {adaKeterangan && (
                    <td className="px-1 py-1">
                      <input
                        className="cell-input"
                        value={r.keterangan}
                        onChange={(e) => onUpdate(r.key, "keterangan", e.target.value)}
                      />
                    </td>
                  )}
                  <td className="whitespace-nowrap px-1 py-1">
                    <button type="button" onClick={() => onMove(r.key)} className="btn btn-secondary mr-1 px-1.5 py-1 text-[10px]">
                      <Repeat size={11} />
                      {moveLabel}
                    </button>
                    <button type="button" onClick={() => onDelete(r.key)} className="btn btn-danger px-1.5 py-1 text-[10px]">
                      <Trash2 size={11} />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Yang dijumlahkan sekarang volume x harga, bukan harga satuannya saja.
              Menjumlahkan harga satuan berarti menambahkan Rp/m2 ke Rp/hari ke Rp/kali --
              angka yang selalu tampil tapi tidak pernah berarti apa-apa. */}
          <p className="border-t border-slate-100 px-2 py-2 text-right text-xs font-semibold text-slate-600">
            Nilai (Σ vol × harga): {formatRp(totalIkut(rows))}
            {rows.some((r) => !r.ikutJumlah) && (
              <span className="block font-normal text-slate-400">
                {rows.filter((r) => !r.ikutJumlah).length} baris tidak dijumlah di berkas (
                {formatRp(rows.filter((r) => !r.ikutJumlah).reduce((s, r) => s + nilaiBaris(r), 0))}) tidak ikut total, tetap
                disimpan sebagai acuan harga
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
