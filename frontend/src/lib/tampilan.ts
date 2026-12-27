/** Bagian layar yang disembunyikan sejak 26 Desember 2026 atas persetujuan Lutfi, karena jarang
 * dipakai. Kode, endpoint, dan datanya tetap ada: membukanya lagi = ubah `false` jadi `true`.
 *
 * Tipenya sengaja `boolean`, bukan `false` harfiah, supaya TypeScript tetap memeriksa kode
 * yang sedang disembunyikan. */
export const TAMPILKAN: Record<
  "hargaWajar" | "katalogMaterial" | "imporFormatRapi" | "trenMaterial" | "logPerubahan" | "jenisSelainBahan" | "tempelUraian",
  boolean
> = {
  /** Tab Harga Wajar. Disembunyikan 27 Desember 2026 atas permintaan Lutfi. */
  hargaWajar: false,
  /** Tab Katalog Material. Disembunyikan 27 Desember 2026 atas permintaan Lutfi: jarang dipakai. */
  katalogMaterial: false,
  /** Tab Import Excel, mode "Format Rapi". */
  imporFormatRapi: false,
  /** Tab Analitik, bagian "Tren Harga Material". Riwayat per material tetap ada di Katalog Material. */
  trenMaterial: false,
  /** Tab Analitik, bagian "Log Perubahan Data". Pencatatan ke audit_log tetap jalan. */
  logPerubahan: false,
  /** Katalog Material: Upah, Alat, dan Konsumabel. */
  jenisSelainBahan: false,
  /** Dashboard, Tambah Baris, mode "Tempel Kolom Uraian". */
  tempelUraian: false,
};
