# Catatan Perubahan — shipyard-pricing

Ditulis untuk dibaca cepat: apa yang berubah, kenapa, dan apa bedanya buat orang yang
memakai aplikasinya. Yang terbaru di atas.

Versi bacanya (lebih enak dibuka): lihat tautan artefak di pesan sesi, atau baca berkas ini
langsung di GitHub.

---

## 27 Desember 2026 — tab Katalog Material ditutup

**Tab Katalog Material disembunyikan** atas permintaan Lutfi, karena jarang dipakai. Data material
dan riwayat harganya tidak dihapus, dan tabnya bisa dibuka lagi (`frontend/src/lib/tampilan.ts`).

---

## 27 Desember 2026 — enak dibuka di HP

**Di layar HP** menunya pindah ke bawah, filter dilipat di satu tombol, dan tiap baris harga jadi
satu kartu: nama pekerjaan, harga, kapal, tahun. Mode Edit di HP tetap memakai tabel yang digeser.
Tampilan di laptop tidak berubah.

---

## 27 Desember 2026 — kartu hitungan kembali, tab Harga Wajar ditutup

**Empat kartu hitungan di Dashboard kembali** (Total Item, Klien, Kapal, Tahun): ternyata dipakai.

**Tab Harga Wajar disembunyikan** atas permintaan Lutfi. Tidak ada bagian lain yang memakainya.
Mencari harga lama tetap bisa lewat kotak cari di Dashboard & Data. Kodenya tetap ada.

---

## 26 Desember 2026 — layar dirampingkan

Yang jarang dipakai tidak lagi tampil, supaya yang sering dipakai lebih cepat ketemu. Tidak
ada data yang dihapus.

**Dibuang:** empat kartu hitungan di atas Dashboard (Total Item, Klien, Kapal, Tahun). Tabelnya
naik ke atas; jumlah baris hasil saringan tetap tertulis di bawah tabel.

**Disembunyikan** (kodenya tetap ada, tinggal dibuka lagi kalau perlu):

- Import Excel, mode "Format Rapi"
- Analitik, bagian "Tren Harga Material" dan "Log Perubahan Data". Perubahan data tetap
  dicatat, dan grafik per material tetap ada di tombol Riwayat di Katalog Material.
- Katalog Material: Upah, Alat, dan Konsumabel
- Tambah Baris, mode "Tempel Kolom Uraian". Yang tersisa: 1 Baris Manual dan Tempel Lengkap.

---

## 9 Desember 2026 — Total di layar Impor Laporan Docking sama dengan TOTAL berkas

**Baris yang kolom Jumlah-nya kosong di Excel tidak lagi ikut total di bawah tabel impor.**
Contohnya baris "Included biaya docking 4 hari pertama", "Total Biaya Lihat Realisasi", dan
tarif seperti Keel Block. Sebelumnya impor Biaya Docking Jeeva Samudera menunjukkan
Rp 423.133.000, padahal TOTAL di berkasnya Rp 400.000.000.

Aturannya cuma satu dan dibaca dari berkasnya sendiri: yang ikut total hanya baris yang punya
angka di kolom Jumlah. Tidak ada daftar kata kunci. Barisnya **tetap disimpan** sebagai acuan
harga; di layar impor nilainya tampil abu-abu bertanda "tidak dijumlah di berkas", dan di bawah
total tertulis berapa baris dan berapa rupiah yang tidak ikut. Berkas tanpa kolom Jumlah sama
sekali: semua baris ikut, sama seperti dulu.

Dicoba ke tujuh berkas asli dan totalnya sama dengan berkas: Jeeva 400 jt, Prana 501,4 jt,
Celestia 457,5 jt, El Aleph 2025 388,5 jt dan 2026 441 jt. Tidak ada yang berubah di data yang
sudah tersimpan, di layar Katalog, atau di Analitik.

---

## 26 Oktober 2026 — Bandingkan Kapal bisa disaring per jenis dan per tahun

**Dua pilihan baru di atas tabel Bandingkan: Jenis Kapal dan Tahun.** Sebelumnya semua tahun
dan semua jenis kapal tercampur dalam satu daftar. Sekarang bisa dilihat, misalnya, KLM saja di
2025. Pilihannya diambil dari data, jadi jenis kapal baru ikut muncul sendiri. Kalau kombinasi
yang dipilih tidak punya data, layar mengatakannya, tidak cuma menampilkan tabel kosong.

**Data kapal di file Biaya Docking sekarang terisi.** Nama kapal, pemilik, ukuran, mesin, dan
tanggal naik dock dibaca dari repair list, dengan ejaan label owner yang macam-macam
("K L A S S", "Panjang Seluruh ( L.O.A )"). Nama berkasnya ikut memuat nama kapal.

---

## 23 Oktober 2026 — grafik Tren Harga Jual Jasa dibuang

Grafik median harga jual per kategori per tahun di tab Analitik dihapus. Peringatannya sendiri
sudah mengakui masalahnya: jumlah kapal per tahun berbeda jauh, jadi naik-turunnya garis bisa
sekadar efek berubahnya campuran kapal, bukan bukti harga naik. Grafik yang tidak bisa
disimpulkan cuma menambah bacaan. Untuk "pekerjaan ini harganya berapa", pakai tab Harga Wajar.

Satu hal yang **tidak** ikut hilang: peringatan "N baris belum punya kategori" dulu menumpang
di grafik itu, dan itu satu-satunya tempat baris tanpa kategori kelihatan. Sekarang dia pindah
ke bagian "Ke Mana Uangnya Pergi". Tab Analitik juga jadi memanggil server 3 kali, bukan 5.

---

## 23 Oktober 2026 — backend bangun 2,5× lebih cepat dan memakai 40% lebih sedikit memori

Hampir seluruh tagihan Railway adalah memori yang terpakai selama service menyala. Dua
perbaikan, tanpa ada fitur yang berubah:

- **Pustaka pembaca Excel baru dimuat saat impor**, bukan sejak backend menyala. Memori backend
  saat diam turun dari 133 MB ke 81 MB.
- **Backend menyala dalam ~1,5 detik**, bukan 3,6–4,2 detik. Setiap kali menyala, backend
  mencocokkan ulang kategori seluruh 8.000-an baris satu per satu (~2,3 detik) walaupun
  hasilnya hampir selalu "tidak ada yang berubah". Sekarang dicocokkan sekali per teks
  kategori, hasilnya sama persis. Ini syarat supaya service bisa ditidurkan saat tidak dipakai
  tanpa membuat pembukaan pertama terasa lambat.

Frontend bisa ikut berhemat dari 156 MB ke 89 MB dengan mengganti start command di Railway
(lihat CLAUDE.md, bagian Deploy) — itu pengaturan, bukan kode.

---

## 23 Oktober 2026 — Harga Wajar tidak memberi harga tengah untuk kata kunci yang campur

Mencari "elbow" tanpa ukuran dulu tetap memberi satu harga tengah, padahal isinya campuran
semua ukuran: di tiap kapal ada Elbow Rp 300.000 sampai Rp 2.100.000, jadi nilai tengah per
kapalnya mirip-mirip dan terlihat "rapat". Sekarang, kalau separuh kapal atau lebih punya
selisih harga 2× lipat atau lebih **di dalam berkasnya sendiri**, harga tengahnya disembunyikan
dan layar menyarankan menambah ukuran ("elbow 2", bukan "elbow"). Pekerjaan yang memang satu
jenis, seperti pengecatan lambung, tidak terpengaruh.

---

## 23 Oktober 2026 — aplikasi menghasilkan file pertamanya: Biaya Docking

**Tab baru: Biaya Docking.** Pilih repair list Excel, dan file Biaya Docking (Pekerjaan Induk)
langsung terunduh: data kapal, description, seluruh baris repair list persis urutan dan
penomorannya, lalu Jumlah, PPN 11%, TOTAL, terbilang, dan tanda tangan. Tidak ada yang
disimpan ke katalog.

**Kolom harga satuan sengaja kosong.** Biaya Docking adalah harga pembuka nego, sedangkan
katalog berisi harga yang sudah disepakati — jadi harganya tetap diputuskan manusia, di
Excel. Begitu harga diisi, Jumlah per baris, TOTAL, dan terbilang ikut berubah sendiri.

**Terbilang tidak bisa salah ketik lagi.** Dihitung rumus dari TOTAL, bukan diketik. Waktu
dicoba dengan harga Biaya Docking GS3 final, TOTAL-nya persis sama (Rp 733.961.970) — tapi
terbilang di GS3 final ternyata kehilangan kata "Ribu". Versi dari aplikasi benar.

---

## 22 Oktober 2026 — Harga Wajar: harga pembanding untuk item yang tidak diingat

**Tab baru: Harga Wajar.** Ketik nama pekerjaan ("sandblasting", "elbow 2"), lalu terlihat
harga satuannya di kapal-kapal lain, dikelompokkan per satuan. Dibuat untuk saat menyusun
penawaran: harga ditentukan bos, dan app ini dibuka untuk item yang harganya tidak diingat.

**Harga tengah tidak selalu muncul, dan itu disengaja.** Median dari pekerjaan yang jarang dan
harganya hasil nego -- misalnya bongkar pasang jendela marine grade, yang tidak dikerjakan tiap
tahun -- terbaca seperti "harga pasar" padahal cuma rata-rata dari dua-tiga kesepakatan.
Karena itu harga tengah cuma tampil kalau pembandingnya **minimal 3 kapal** dan harganya tidak
**menyebar lebih dari 2× lipat**. Kalau tidak, layar menyebut alasannya terang-terangan.

**Satu kapal per tahun = satu suara.** Lima belas baris Elbow dari satu berkas tidak boleh
menentukan angkanya sendirian.

**Selalu ada patokan.** Bos suka ada satu angka pegangan, jadi tiap kelompok menampilkan
**harga terakhir** lengkap dengan kapal dan kliennya. Kalau tahun terbaru punya dua kapal,
keduanya tampil -- memilih salah satu sama saja dengan mengarang patokan. Angkanya selalu
harga yang benar-benar tertulis: kalau satu kapal punya dua baris (Rp 350.000 dan
Rp 380.000), yang tampil "Rp 350.000 – Rp 380.000", bukan Rp 365.000 yang tidak ada di
dokumen mana pun.

**Pencariannya ketat, beda dari kotak cari katalog.** Salah ketik tidak dimaafkan, karena
"sandblasting" dan "sweepblasting" dinilai 54% mirip -- cukup untuk tercampur jadi satu harga,
padahal harganya jauh berbeda. Ukuran dicocokkan utuh: "elbow 2" tidak menarik elbow 12,
2,5, 1/2, atau 2 1/2, dan "sch 40" tetap menemukan "Sch. 40" dan "SCH-40". Kotak cari di
tab Dashboard & Data tidak berubah.

**m2 dan m² akhirnya satu kelompok.** Ejaan satuan dipetakan ke satuan baku (`m2`/`M2`/`m²` →
m², `bh`/`buah`/`pc` → pcs, dan seterusnya) saat membaca; tabel harganya sendiri tidak
disentuh. Ejaan yang belum dikenal tetap tampil dengan namanya, bertanda "ejaan belum
diperiksa", supaya daftarnya bisa dilengkapi. `m'` sengaja dibiarkan terpisah sampai artinya
dipastikan. Satuan borongan (Ls, Lot, Paket) ditandai.

**Diperiksa dua putaran sebelum dikirim.** Pemeriksaan terpisah menemukan ukuran pipa yang
tercampur ("elbow 3/4"" ikut menarik semua ukuran, lalu "elbow 2" ikut menarik 2 1/2"),
patokan yang menampilkan angka buatan, kalimat "separuh docking ada di …" yang tidak benar
untuk 3 kapal, dan beberapa celah di tes. Semuanya sudah diperbaiki, dan tiap celah tes
dibuktikan tertutup dengan sengaja memasang kesalahannya lagi.

---

## 22 September 2026 — analitik menjawab "uangnya ke mana", dan dua kapal yang ternyata satu

**Seksi baru: Ke Mana Uangnya Pergi.** Analitik selama ini cuma bisa menjawab "harga
satuannya berapa". Sekarang ada nilai pekerjaan — volume × harga satuan — per kategori per
tahun, plus perbandingan antar kapal dan antar klien. Ini yang baru mungkin sejak kolom
`volume` ada: tanpa kuantitas, satu baris Rp 300.000 bisa berarti Rp 300.000 atau
Rp 90.000.000, dan tidak ada cara membedakannya.

**Angkanya sengaja tidak dibulatkan ke atas jadi "total biaya docking".** Baru 40,4% baris
(3.243 dari 8.024) punya volume, dan cakupannya tidak acak — dia mengikuti jalur impor, jadi
per kapal melompat dari 24% sampai 100%. Kalau yang ditampilkan cuma satu angka rupiah,
kapal yang seperempat barisnya terbaca akan terlihat murah, bukan terlihat belum terukur.
Karena itu tiap baris membawa kolom **Cakupan** yang menyebut pecahannya (`61/90`), dan kapal
yang belum punya volume sama sekali tetap muncul bertanda **"belum terukur"** — bukan
disembunyikan. Perbandingan yang kehilangan pesertanya terlihat lengkap padahal tidak.

**Filter Jenis Kapal (KLM / KMP / KN / LCT / MV).** Diturunkan dari token pertama nama kapal,
bukan kolom baru — tidak ada yang perlu diisi waktu menambah baris, dan tidak ada kolom
kedua yang bisa basi. Diverifikasi: kelima jenis menjumlah persis 8.024 baris, tidak ada
yang jatuh.

**Dua kapal yang sebenarnya satu, dan dua PT yang sebenarnya satu.**
`KMP. PRIMA  NUSANTARA` (spasi ganda, 166 baris) dan `KMP. PRIMA NUSANTARA` (210 baris)
selama ini jadi dua entri terpisah di dropdown — memilih salah satu menyembunyikan separuh
barisnya tanpa memberi tahu. Idem `KMP.  MUNIC 1` dan `MV.  ARUNA ODDYSEY`. Sekarang
dirapikan **saat membaca**, bukan dengan meng-UPDATE tabelnya: `nama_perusahaan` dan
`nama_kapal` tetap merekam apa yang tertulis di dokumen asli, aturan yang sama dengan
`kategori_pekerjaan`.

Begitu juga `PT. AGUNG TAMA RAYA` dan `PT. AGUNG TRANSINA RAYA` — satu induk, dan tanpa
pemetaan `klien_induk` perbandingan klien membelah satu klien jadi dua yang masing-masing
terlihat separuh. Kanoniknya `PT. AGUNG TAMA RAYA`; kalau induknya ternyata entitas ketiga,
satu UPDATE di tabel itu cukup dan tidak ada baris katalog yang perlu disentuh.

Efek sampingnya: KPI "Total Kapal" dulu menghitung 14 sementara dropdown di bawahnya
mendaftar 13 — selisih yang mustahil ditebak dari layar. Keduanya sekarang memakai
perhitungan yang sama.

**Pertanyaan lama yang tertutup: tidak ada baris tanda tangan di produksi.** Keempat kata
penandanya dicari ke seluruh 8.024 baris; satu-satunya yang kena adalah baris pekerjaan yang
sah — `Dibuatkan laporan pengedokan kapal (Docking Report) mengetahui class`, Rp 5.000.000,
KMP. TRIMAS ELLISA. Bukan sampah, dan jangan dihapus.

**Tampilan.** Teks pindah dari Inter ke **Plus Jakarta Sans** — hurufnya lebih bulat dan
lebih tenang di ukuran 12-13px yang mengisi hampir seluruh tabel di app ini. Angka jadi
tabular secara global, jadi kolom rupiah berhenti bergoyang waktu nilainya berubah, tapi
dikembalikan ke proporsional di dalam paragraf supaya angka di tengah kalimat tetap enak
dibaca. Bayangan kartu dibuat berlapis dan lebih tipis, dan ada satu aturan `:focus-visible`
untuk semua yang bisa di-Tab. Tidak ada dependensi baru — seluruhnya di `index.css`.

**Riwayat harga material: tanggalnya bisa dibaca, dan titiknya bisa ditemukan.**
Tabel riwayat harga selama ini **diurutkan oleh kolom yang tidak ditampilkan** — backend
mengurutkan `tahun_pembelian, berlaku_dari` (lihat `urutan_harga_sql`), tapi tabelnya cuma
memperlihatkan `berlaku_dari`. Untuk baris yang dua tahunnya berbeda — 9 dari 68 baris di
cadangan 9 Agustus — barisnya tampak melompat tanpa sebab yang kelihatan dari layar.

Sekarang titik harga dikelompokkan per **tahun beli** dengan judul yang menempel waktu
digulir, terbaru di atas, dan tiap kelompok menyebut jumlah titiknya. Baris yang tanggal
berlakunya jatuh di tahun lain diberi tanda **"beda tahun"** — itu penjelasan kenapa dia
duduk di kelompok yang terlihat salah. Tanggal ISO (`2026-11-05`) diganti bentuk yang
terbaca (`5 Nov 2026`) di drawer, di tabel material, dan di KPI Update Harga Terakhir.

Sumbu-X grafik riwayat juga berhenti berbohong soal jarak waktu. Sebelumnya tanggal dipakai
sebagai **kategori**, jadi pembelian Januari dan Februari terlihat sejauh pembelian 2025 dan
2026 — garis yang menanjak landai lalu curam jadi tak terbaca bedanya, padahal itu justru
yang dicari. Sekarang sumbunya numerik dalam waktu asli.

Satu konsekuensi sengaja dibiarkan terlihat, bukan dirapikan: titik yang tanggal berlakunya
jatuh di tahun berbeda diplot di posisi tanggal itu, sehingga grafiknya bisa membelok tajam.
Tanggalnya **tidak dikarang ulang** ke tahun pembelian — bulan sebenarnya tidak diketahui,
dan menebaknya akan menampilkan angka yang tidak pernah ada di dokumen mana pun. Titik
seperti itu digambar kuning berongga dengan keterangan di bawah grafik, supaya belokannya
punya penjelasan alih-alih jadi misteri.

Stat "Rentang" di drawer juga pindah dari `berlaku_dari` ke `tahun_pembelian`, jadi angkanya
sekarang sama dengan sumbu-X grafik tren di tab Analitik. Sebelumnya dua layar bisa menyebut
rentang yang berbeda untuk material yang sama.

---

## 1 September 2026 — angka total berhenti menyamar jadi harga satuan

**Berkas docking yang menulis "Sat" sekarang terbaca benar.** Ini kegagalan paling mahal
sejauh ini, dan sepenuhnya tanpa suara: tidak ada error, tidak ada peringatan, dan angkanya
cukup masuk akal sehingga tidak ada alasan curiga.

Semua berkas docking yang pernah ditangani menulis sub-kolom harga satuannya **"Satuan"**.
"Docking DEAL KMP. PRATHITA IV" menulisnya **"Sat"** — kata yang sama persis dengan sub-kolom
satuan di grup VOLUME. Pencocokan sama-persis meleset, lalu parser jatuh ke kolom terakhir
grup harga: kolom **Jumlah**. Seluruh 154 baris masuk katalog dengan angka **total** sebagai
harga satuan.

"Penggunaan listrik harian, 19 hari" tersimpan seharga Rp 13.300.000, bukan Rp 700.000.
Baris ber-volume 1 ("Ls", "kali") kelihatan benar, karena di situ satuan dan total memang sama
— jadi gejalanya cuma muncul di sebagian baris.

Buktinya satu angka: jumlah seluruh "harga satuan" yang masuk persis sama dengan angka JUMLAH
di berkasnya, Rp 1.154.862.810. Sesudah perbaikan, volume × harga menjumlah ke angka yang
sama, selisih Rp 0.

**Kalau kamu pernah mengimpor berkas docking bertajuk "Sat", barisnya ada di katalog sekarang.**
Tandanya: harga satuan yang kelihatan terlalu besar untuk satuannya, di baris yang volumenya
lebih dari 1. Impor ulang berkasnya akan menghasilkan angka yang benar.

**Palang baru yang memeriksa bentuk header, bukan angkanya.** Kalau di satu grup harga
sub-kolom Satuan dan Jumlah terbaca di kolom yang sama, layar pratinjau bilang sebelum apa pun
disimpan. Palang ini tidak bisa berbunyi palsu seperti palang penjumlahan — dia memeriksa
susunan judul, bukan menjumlahkan baris yang boleh saja bersyarat.

**Nama kapal tidak lagi kebawa titik dua.** Di berkas ini label dan nilainya menyatu dalam satu
sel: `": KMP PRATHITA IV"`. Titik duanya dulu ikut ke nama kapal, lalu ikut jadi prefix ID
baris. Berlaku juga untuk nama pemilik.

**Tahun terisi walau berkasnya tidak menyebut "PERIODE DOCKING".** Urutan barunya: periode
docking → tanggal **NAIK DOCK / TURUN DOCK** (diambil tahunnya saja) → tanggal perjanjian →
nama sheet/berkas → upaya terakhir dari sel yang benar-benar bertipe tanggal. Yang terakhir
**mengaku sebagai tebakan** lewat peringatan di layar, dan sengaja cuma membaca sel bertipe
tanggal: itu yang membuat "TAHUN PEMBUATAN : 1968" (angka) dan nomor surat berakhiran
"/II/2024" (teks) tidak ikut terbaca. Sebelumnya berkas seperti ini bertahun kosong, dan tanpa
tahun barisnya tidak bisa disimpan sama sekali.

**Layar pratinjau docking: kolom Vol dan Sat dilebarkan, Keterangan menyembunyikan diri kalau
kosong.** Di berkas seperti PRATHITA IV kolom KETERANGAN di Excel-nya kosong di seluruh 281
baris, jadi yang tersisa cuma kolom kosong yang mendesak Vol — padahal Vol bisa berisi 6000
(ltr) dan angkanya terpotong. Kolomnya disembunyikan, bukan dihapus: dialah yang menentukan
sebuah baris masuk Addendum, jadi begitu ada isinya dia muncul lagi. Dihitung per tabel, jadi
Induk boleh kehilangan kolomnya sementara Addendum tetap menampilkannya. Isinya tetap
tersimpan apa pun yang tampil di layar.

**Angka 0 berhenti jadi bagian uraian pekerjaan.** Kolom penomoran di berkas ini berisi
angka 0 di baris lanjutan -- pengisi tata letak, bukan isi. Nolnya ikut terbaca sebagai
teks, jadi 56 dari 154 uraian berawalan "0 ": "0 1 x Primer ( Red 175 mikron )".

Yang lebih merugikan tidak kelihatan di teksnya. Karena nol itu dihitung sebagai isi,
kedalaman kolom tiap baris meleset, dan baris induk tergusur oleh anaknya sendiri --
"Bongkar pasang selang air tawar" kehilangan jejak bahwa dia bagian dari "Di berikan air
tawar untuk keperluan kapal". Di berkas ini baris yang punya konteks induk naik dari 14
jadi 111.

**Dua baris berharga yang uraiannya kosong tidak lagi jadi baris bernama "0".** Baris 187
dan 194 hanya memuat volume dan harga; nama pekerjaannya ada di baris induk tepat di
atasnya ("Repleting gading-gading internal rampdoor ..."). Sekarang uraiannya dipinjam
dari induk itu, dan pinjamannya diumumkan lewat peringatan supaya bisa diperiksa. Rp
681.380 dan Rp 730.050 tetap di katalog dengan nama yang bisa dibaca.

Palangnya: baris kaki berkas (**Jumlah**, **PPN 11%**, **Jumlah + PPN**) juga tidak punya
uraian, dan angkanya justru terbesar di berkas. Yang membedakan baris lanjutan yang sah
dari baris kaki adalah **volume** -- baris lanjutan punya, baris kaki cuma punya satu
angka jadi. Tanpa palang itu ketiganya masuk sebagai pekerjaan senilai Rp 1,15 miliar,
Rp 127 juta, dan Rp 1,28 miliar, dan jumlah impor jadi 3,2x angka yang benar.

**README: `createdb shipyard_test` ternyata belum cukup.** `tabel_katalog_harga` tidak dibuat
oleh repo ini, jadi di database yang benar-benar kosong seluruh suite error di fixture dengan
pesan yang menuding hal lain. DDL-nya sekarang ada di README.

## 24 Agustus 2026 — repair list masuk sendiri, dan impornya memeriksa dirinya sendiri

**Mode impor ketiga: Repair List / Rincian Negosiasi.** Berkas "REPAIR LIST" atau "RINCIAN"
sekarang bisa diunggah langsung. Seksi angka romawi jadi kategori, sub-seksi huruf dan baris
induk yang tidak berharga jadi konteks, dan baris berharga di kedalaman mana pun ikut terambil.
Sebelumnya cuma ada parser untuk "REALISASI BIAYA DOCKING" — dokumen yang lahir di akhir
pekerjaan. Repair list lahir di awal dan justru jadi dasar penagihan, dan memasukkannya berarti
mengekstraksi manual di luar aplikasi.

**Impornya sekarang memeriksa dirinya sendiri.** Sebelum apa pun disimpan, layar pratinjau
menunjukkan tiga angka berdampingan: nilai yang terbaca, angka **JUMLAH** yang tertulis di
berkas, dan selisihnya. Hijau kalau nol, merah kalau tidak. Angkanya dihitung ulang tiap kali
tabelnya disunting, jadi menghapus satu baris langsung terlihat. Sebelumnya satu-satunya cara
tahu ada baris yang jatuh adalah menjumlahkan sendiri di luar aplikasi — dan kalau tidak
dilakukan, tidak ada yang memberi tahu.

**Volume disimpan sebagai angka — di ketiga jalur impor, bukan cuma yang baru.** Kolom baru
`volume` dan `satuan` mendampingi `volume_satuan` yang lama (yang tidak disentuh sama sekali).
Tanpa angkanya, "berapa nilai pekerjaan pengecatan untuk kapal ini" tidak bisa dijawab, dan
membandingkan harga antar kapal jadi menyesatkan: pengecatan di dua kapal sama-sama Rp 200.000
per m², tapi satu 269 m² dan satu 230 m².

Yang mungkin mengejutkan: `volume_satuan` selama ini **tidak pernah** berisi "269 m²" — isinya
satuan saja ("Ls", "Hari", "Kali"). Kuantitasnya tidak pernah tersimpan. Di impor Laporan
Docking angkanya bahkan sudah dibaca sejak dulu, cuma dipakai membagi kolom Jumlah jadi harga
satuan, lalu dibuang. Sekarang ikut tersimpan, dan tabel pratinjau docking punya kolom Vol,
Sat, Nilai, dan Keterangan sendiri.

**Angka "Total" di pratinjau docking sekarang berarti sesuatu.** Sebelumnya yang dijumlahkan
harga satuannya saja — menambahkan Rp/m² ke Rp/hari ke Rp/kali. Sekarang yang dijumlahkan
volume × harga.

**Blok tanda tangan berhenti jadi baris harga.** Di baris "Diketahui dan Disetujui oleh :"
ada sel tanggal yang mendarat di kolom harga satuan, dan pembaca .xls mengembalikannya sebagai
nomor seri Excel. Jadi tiap berkas Laporan Docking menyumbang satu baris katalog palsu seharga
Rp 46.197 — cukup masuk akal sebagai harga sehingga tidak pernah ada yang curiga. Kalau kamu
pernah mengimpor laporan docking, baris seperti itu kemungkinan ada di katalog: cari uraian
yang mengandung "Disetujui" atau "Diketahui".

**Baris beruraian sama tidak lagi ambigu.** Kolom baru `induk_uraian` menyimpan konteks baris
induknya. Di satu repair list ada tiga baris berbunyi persis "Excentric P/N 51.06501-0339" —
yang membedakan cuma baris induk yang tidak berharga di atasnya (Main Engine Tengah / M/E Kiri
/ M/E Kanan), dan harganya memang beda: Rp 12,5 juta untuk yang tengah, Rp 15 juta untuk kiri
dan kanan. Di tabel katalog, induknya muncul sebagai baris kecil di atas uraiannya. Dari tiga
berkas: 44 kelompok baris yang tadinya tidak terbedakan jadi nol.

**Kolom Keterangan ikut tersimpan.** Ada di ketiga berkas dan sering berisi catatan yang
menjelaskan harganya, mis. "Dilaksanakan oleh Kantor Kesehatan Pelabuhan".

**Impor "Format Rapi" menolak berkas berisi lebih dari satu kapal.** Sebelumnya berkas seperti
itu tetap diproses sampai selesai: seluruh barisnya tercatat atas nama kapal yang kebetulan
muncul paling atas, tanpa peringatan apa pun — dan karena kapal dan tahun ikut membentuk ID
baris, salahnya permanen. Sekarang ditolak dengan menyebut kapal-kapalnya. Perusahaan dan tipe
yang bercampur cuma memperingatkan, karena keduanya masih bisa dibetulkan lewat layar edit.

**Empat template laporan docking yang dulu gagal diam-diam sekarang terbaca.** Berkas yang
menamai kolomnya "Nama Barang" alih-alih "Uraian", atau "INDUK (Rp.)" alih-alih "Harga",
sebelumnya menghasilkan **nol baris tanpa pesan error apa pun** — tidak ada bedanya dengan
berkas kosong. Begitu juga berkas yang tidak menulis "Nama Kapal" tapi menyebut kapalnya di
baris "Lokasi". Total 714 baris yang selama ini tidak bisa masuk.

**Baris anak di laporan docking membawa konteks induknya.** Di satu laporan ada 15 baris
berbunyi persis "Elbow" dengan harga Rp 300.000 sampai Rp 2.100.000. Harganya memang beda —
jalur pipanya beda — tapi katalog tidak menyimpan alasannya. Sekarang tiap baris menyebut
jalur pipanya sendiri.

**Sepuluh kategori baru dikenali.** Sebutan seksi di repair list bentuknya beda dari laporan
realisasi. Tanpa alias barunya, 374 dari 385 baris masuk tanpa kategori sama sekali; sekarang
385 dari 385 terpetakan.

Satu hal yang sengaja belum dikerjakan: kotak pencarian belum mencari ke dalam kolom induk,
jadi mengetik "Main Engine Tengah" belum menemukan baris part-nya. Mencari nama partnya sendiri
tetap jalan.

---

## 4 Agustus 2026 — mengisi Upah dan Alat tidak lagi satu-satu

**Tempel satu kolom sekaligus.** Salin daftar nama dari mana pun, tempel di kotak Nama baris
pertama, dan tiap baris teks jadi satu baris sendiri — barisnya ditambah otomatis kalau
kurang. Menyalin beberapa kolom dari Excel juga bisa: tiap kolom mendarat di tempatnya.
Sebelumnya menempel teks banyak baris ke satu kotak cuma menghasilkan satu baris kacau,
karena begitulah perilaku bawaan browser, sehingga daftar apa pun harus disalin sel per sel.

**Istilah pembelian tidak lagi dipaksakan ke tarif sendiri.** Untuk Upah dan Alat, "Tahun
Pembelian" jadi **"Tahun Berlaku"**, "Jenis Dokumen" jadi **"Dasar Penetapan"** dengan pilihan
SK Manajemen / Memo Internal / Hasil Rapat menggantikan Quotation / PO / Invoice yang tidak
pernah relevan, dan "Nomor Dokumen" jadi "Nomor SK / Memo". Tarif tukang tidak dibeli dari
siapa pun; menanyakan tahun pembeliannya tidak pernah masuk akal.

**Kolom Part No. hilang untuk Upah.** Tenaga kerja tidak punya part number. Alat tetap punya —
model dan kapasitas ditulis di situ.

**Titik ribuan pada tempelan dibaca sebagai ribuan.** "150.000" sekarang menjadi seratus lima
puluh ribu, bukan 150. Sebelumnya titik selalu dibaca sebagai desimal — keputusan yang
disengaja untuk isian yang diketik satu per satu, karena "1.050" memang ambigu dan orang yang
mengetik bisa langsung melihat hasilnya. Untuk tempelan puluhan baris keadaannya terbalik:
tidak ada yang memeriksa satu per satu, dan kesalahan 1000× lolos tanpa jejak. Angka yang
ditafsirkan begitu dihitung dan dilaporkan di bawah tabel, jadi penafsirannya tidak diam-diam.
Format desimal dua angka seperti "45.10" dari quotation EUR tetap dibaca sebagai desimal.

## 4 Agustus 2026 — tab "Struktur Biaya"

Tampilan untuk tabel AHSP yang dibangun kemarin. Satu tab baru di sidebar.

Isinya: dua kartu ringkasan (berapa analisa yang rinciannya sudah lengkap, berapa komponen
yang belum berharga), daftar item yang dijual dengan status per baris, dan lembar rincian
yang bisa dibuka dengan mengklik barisnya.

**Urutan kelompok biaya mengikuti data, bukan dipatok.** Di file Excel asli urutannya
berbeda-beda per pekerjaan — 29 blok Upah-Alat-Bahan, 13 cuma Upah-Alat, 8 cuma Alat. Jadi
nomor kelompok diambil dari urutan komponennya, tidak dikunci Bahan-Upah-Alat.

**Menambah komponen baru bisa langsung dari lembar AHSP.** Ketik namanya; yang mirip di
katalog ditampilkan lebih dulu, opsi "buat baru" ada di bawahnya. Barang yang dibuat lewat
sini tersimpan ke Katalog Material juga — memang satu tabel yang sama dilihat dari dua layar.
Pencariannya sengaja memakai dua kata pertama saja: mengetik "Cat Epoxy 5kg" tidak akan
menemukan "Cat Epoxy" yang sudah ada kalau seluruh teksnya dipakai, dan di situlah barang
kembar lahir.

Baris yang komponennya belum berharga diberi latar kuning dan tulisan "belum ada harga",
tidak pernah nol. Kalau ada satu saja yang bolong, angka totalnya diredupkan, dilabeli
"subtotal sementara", dan diberi keterangan bahwa angka itu lebih rendah dari biaya
sebenarnya — harga jualnya sendiri ditahan backend.

Di bawah setiap total tertulis **"belum termasuk PPN"**. Karena harga jual sama persis dengan
biaya modal, angka itu mudah disalahartikan sebagai harga final ke pelanggan.

**Lembar rincian dirombak di hari yang sama: dua bentuk baris, bukan satu.**

Semula tiap baris punya kolom Qty · Satuan · Shift · Jml Hari yang sama, dan kolom terakhir
itu dinamai terhadap satuan yang dijual. Untuk pekerjaan per m² masih terbaca; untuk satuan
lain jadi omong kosong — "hari per Pcs" membuat pekerjaan maintenance terdengar seperti
produksi barang, dan baris pasir terpaksa diisi "Jml Hari = 1" yang tidak berarti apa-apa.

Yang terlewat: **Qty, Shift, dan Jml Hari bukan tiga fakta, melainkan cara menurunkan satu
angka** — koefisien AHSP, yang satuannya milik sumber dayanya sendiri, bukan milik barang
yang dijual. "3 orang × 1 shift × 0,02 hari" adalah cara menuliskan **0,06 OH**.

Sekarang tenaga kerja dan alat menampilkan penurunannya *beserta hasilnya* (Banyaknya ·
Shift · Lama → Koefisien "0,06 OH"), sementara bahan dan konsumabel cuma punya satu kolom
Koefisien — keduanya habis dipakai, tidak punya dimensi waktu sama sekali. Excel aslinya pun
sudah menunjukkan gejala ini: 18 dari 298 barisnya memang cuma memakai Qty × Harga.

Di bawah kotak Lama ada pembanding hidup: ketik 0,02 dan muncul "≈ 50 m² per hari". Kolom itu
punya satu mode gagal yang mahal — salah ketik 0,2 alih-alih 0,02 melipatgandakan harga 10×
tanpa terlihat aneh sedikit pun. Angka pembaliknya jauh lebih mudah dibantah orang lapangan.
Untuk koefisien di atas 1 hari kalimatnya dibalik jadi durasi ("3 hari untuk 1 Unit"), karena
di sana pembaliknya justru membingungkan.

**Catatan untuk yang memakai:** "koefisien" dan "OH" (Orang-Hari) adalah istilah baku AHSP
yang mungkin belum familiar. Artinya sederhana — berapa banyak sumber daya untuk satu satuan
yang dijual.

**Perbaikan menyusul di hari yang sama.** Menghapus material yang sedang dipakai di sebuah
analisa sebelumnya gagal dengan "Gagal menyimpan ke database" — benar bahwa tidak ada data
yang hilang, tapi tidak menyebutkan sebabnya, sehingga satu-satunya tindakan yang masuk akal
(mencoba lagi) dijamin gagal terus. Sekarang penolakannya menyebut barangnya dipakai di
analisa mana dan apa yang harus dilakukan. Selain itu: kotak Qty tidak lagi menampilkan
`2.000000`, komponen kembar ditolak saat dipilih alih-alih saat disimpan, dan tab ini
disembunyikan dari pengguna yang bukan admin — seluruh endpoint-nya memang dibatasi admin,
jadi sebelumnya mereka cuma mendapat pesan "Admin only".

## 3 Agustus 2026 — upah dan alat bisa diinput, dan fondasi Struktur Biaya

Dua langkah pertama Langkah 3 roadmap (lihat
[rencana-langkah-3-struktur-biaya.md](rencana-langkah-3-struktur-biaya.md)).

**Katalog Material sekarang menampung empat jenis, bukan cuma bahan.** Ada pemilih
Bahan / Upah / Alat / Konsumabel di atas tabel. Sebelumnya `jenis = 'BAHAN'` dikunci mati di
enam tempat di kueri, jadi tidak ada satu pun cara memasukkan tarif tukang atau alat —
padahal analisa harga satuan tanpa upah dan alat cuma jadi daftar belanja.

Untuk Upah dan Alat, kolom Supplier dan Kapal hilang dari tabel, form, dan susunan tempel
Excel. Tarif tukang dan kompresor sendiri tidak dibeli dari supplier mana pun; menampilkan
dua kolom yang selamanya kosong cuma bikin orang mengira ada yang belum diisi.

Tab Bahan tidak berubah isinya sama sekali — nilai bawaannya tetap `'BAHAN'`, jadi kueri yang
dijalankan sama persis dengan sebelumnya. Ada tes otomatis yang menjaga batas itu.

**Tabel `ahsp` dan `ahsp_komponen` beserta API-nya sudah berdiri**, tanpa tampilan dulu.
Tiga hal yang sengaja ditolak aplikasinya:

- **Komponen tanpa harga tidak pernah dihitung sebagai nol.** Analisa yang separuh biayanya
  belum berharga ditandai belum lengkap, komponennya disebut satu per satu, dan harga
  jualnya ditahan — tidak dikeluarkan angka yang terlihat seperti harga final.
- **Mata uang berbeda tidak dijumlahkan dan tidak dikonversi.** Konversi butuh kurs, kurs
  butuh tanggal dan sumber yang disepakati; menebaknya sama saja mengubah harga diam-diam.
- **Menyimpan rincian itu satu transaksi penuh.** Kalau satu baris bermasalah, tidak ada
  satu pun baris yang tersimpan — pelajaran yang sama dengan perbaikan impor docking
  31 Juli.

Baris komponen menyimpan **qty, shift, dan jumlah hari terpisah**, bukan satu koefisien hasil
perkalian. "4 orang, 1 shift, 0,07 hari" bisa diperiksa orang lapangan; "0,28" tidak bisa.
Semua angka diproses sebagai desimal tepat, bukan bilangan pecahan biner — kalau tidak,
4 × 1 × 0,07 × 50.000 menghasilkan 14.000,000000000002.

**Tidak ada markup di tingkat analisa harga satuan.** Ini diverifikasi dari file Excel asli
perusahaan: 54 dari 54 blok punya nilai akhir sama persis dengan jumlah subtotalnya, tanpa
satu pun baris overhead atau keuntungan. Marginnya sudah tertanam di tarif tiap komponen, dan
PPN ditambahkan sekali di tingkat dokumen penawaran — bukan per item.

## 1 Agustus 2026 — cadangan database akhirnya benar-benar ada

**`backup-service` selama ini tidak mencadangkan apa pun.** Berkas `backup.py`-nya kosong
0 byte sejak dibuat 27 Juli 2026 — hash blob-nya `e69de29`, hash baku Git untuk berkas
kosong. Service-nya sukses tiap kali menjalankan berkas kosong, keluar dengan status 0,
tidak pernah terlihat merah. Satu-satunya cadangan yang ada cuma tabel
`backup_katalog_harga_juli2026` berisi 3.054 baris, sementara tabelnya sekarang 4.914 baris.

Sekarang skripnya menyalin **seluruh tabel** jadi CSV, membungkusnya jadi satu `.tar.gz`
beserta manifest jumlah baris, lalu mengunggahnya ke Backblaze B2 — di luar Railway, jadi
selamat kalau ada apa-apa dengan platformnya.

Dua penolakan yang disengaja supaya kegagalan diam tidak terulang: menolak mengunggah kalau
tidak ada tabel atau semua tabel kosong, dan memverifikasi ukuran objek dengan membacanya
ulang dari B2 sesudah unggah. Kalau salah satu tidak terpenuhi, service-nya gagal terang-terangan.

Cadangan pertama sudah jalan dan **sudah diuji pulih**: diunduh kembali dari B2, dibongkar,
dan jumlah baris tiap tabel cocok persis dengan database. Termasuk 2.950 baris yang memuat
newline di dalam sel — dibandingkan byte demi byte, identik.

---

## 31 Juli 2026 (ketiga) — impor tidak lagi menggantung tanpa kabar

**Impor docking punya batas waktu 5 menit.** Sebelumnya permintaan yang menggantung tidak
pernah selesai dan tombolnya terkunci selamanya. Kalau batas itu terlampaui, pesannya
menyebut akibatnya: penyimpanan belum tentu gagal, jadi muat ulang dan cek tabelnya dulu
sebelum mencoba lagi. Mencoba ulang secara buta justru yang bikin kejadian 31 Juli
membingungkan.

**Saat menyimpan, jumlah barisnya ditampilkan** beserta peringatan jangan menutup halaman.

Deteksi tahun dari nama berkas sengaja dibiarkan manual — angka tahun di nama berkas itu
tahun terbit dokumen realisasi (saat deal dan pembayaran), bukan waktu survei dan
pengerjaan, jadi keduanya memang bisa berbeda.

---

## 31 Juli 2026 (kedua) — impor docking dan input material

Menangani kegagalan impor docking KMP. RHAMA GIRI NUSA (396 baris) yang berakhir
`Failed to fetch`, dan mempermudah input katalog material.

**Impor docking tidak bisa lagi menyimpan separuh data.** Induk dan Addendum kini satu
transaksi. Sebelumnya Induk bisa tersimpan sementara Addendum gagal, tanpa cara bagi
pengguna untuk tahu bahwa separuh datanya sudah masuk.

**Penomoran ID tidak bisa lagi tabrakan.** Nomor urut dihitung di dalam transaksi yang
sama dengan penyimpanannya, dan dikunci per kapal+tahun sehingga dua orang yang mengimpor
kapal sama bersamaan tidak saling menabrak. Sekaligus memperbaiki pencocokan awalan ID —
tanda `_` pada nama kapal dulu diperlakukan sebagai wildcard, sehingga nomor urut satu
kapal bisa melompat gara-gara baris kapal lain.

**Pesan error database sekarang terbaca.** Sebelumnya error tersangkut di lapisan yang
membuat browser memblokir responsnya, jadi yang muncul cuma `Failed to fetch` dan sebab
aslinya hilang. Sekarang tampil sebagai pesan yang bisa ditindaklanjuti.

**Impor jadi jauh lebih sedikit bolak-balik ke database** — 396 baris turun dari 400
perintah menjadi 8.

**Input katalog material punya jalan tengah.** Sebelumnya cuma ada dua pilihan: menempel
seluruh tabel dari Excel, atau mengisi satu baris manual berulang kali.

- Form **Input Beberapa Baris**: supplier, kapal, tahun, tanggal, mata uang, dan dokumen
  diisi sekali di atas; per barang tinggal mengetik nama, part number, satuan, dan harga.
  Untuk quotation 25 baris, isian turun dari 225 sel jadi 100 plus 6 isian bersama.
- **Pratinjau paste bisa diedit di tempat**, tidak perlu mengulang paste dari Excel gara-gara
  satu sel meleset. Tiap kolom punya tombol isi-ke-bawah, dan tiap baris bisa diduplikat.

---

## 31 Juli 2026 — `ac6414e`

- **Kolom harga akhirnya menerima desimal.** Sebelumnya mengetik `49.0` langsung kehilangan
  titiknya, jadi harga pecahan mustahil dimasukkan lewat form. Koma juga diterima (`49,5`).
  Titik sebagai pemisah ribuan sengaja tidak ditebak — `1.050` ambigu dan menebaknya bisa
  mengubah harga diam-diam.
- **Grafik tren material bisa dipersempit** per supplier dan per material.
- **Paste dari Excel punya isian Jenis Dokumen dan Nomor Dokumen** yang berlaku untuk seluruh
  baris. Sebelumnya tidak ada tempat sama sekali untuk nomor quotation, sehingga asal-usul
  29 dari 46 titik harga tidak tercatat.

## 30 Juli 2026 — `d18c8ab`

- **Filter kapal, supplier, dan tahun sekarang melihat seluruh riwayat harga.** Sebelumnya
  hanya melihat harga terakhir, jadi material yang pernah dibeli untuk kapal A tapi harga
  terakhirnya dari kapal B hilang dari hasil filter A. Nyata terjadi: filter ANTAREJA
  menampilkan 18 material padahal 25. Harga yang ditampilkan kini ikut kapal yang difilter.
- **Opsi filter tidak pernah menyesatkan lagi** — sebuah pilihan hanya muncul kalau
  memilihnya benar-benar menghasilkan baris.
- **Median harga jual jasa menyebutkan kapal penyusunnya.** Median dari 2 kapal dan median
  dari 20 kapal terlihat sama meyakinkan tanpa informasi ini.
- **Tren harga material punya grafik**, bukan cuma tabel daftar. Satu grafik per mata uang.
- **Pratinjau dampak paste**: sebelum menyimpan, tiap baris diberi label material baru,
  titik harga baru (dengan persen perubahannya), atau dilewati karena harganya sama persis.
- **Part number jadi penentu identitas material** kalau ada. Tidak diwajibkan, karena cat,
  plat, dan konsumabel memang tidak punya nomor.

## 29 Juli 2026 — `78fc310` dan `aecc496`

Langkah 2 roadmap: fondasi tren harga.

- **Tab Analitik baru**: tren harga jual jasa 2024–2026 dari data realisasi docking, dibaca
  saja tanpa mengubah tabel aslinya.
- **Drawer Riwayat Harga** di tiap baris material — daftar harga, grafik, tambah dan hapus
  titik harga.
- **Jejak audit**: siapa menambah, mengubah, atau menghapus data, tercatat di tabel terpisah.
- **Material kembar digabung** — 43 baris menjadi 21 material unik. Duplikasi itu membuat
  riwayat harga satu barang terbelah sehingga tren tidak akan pernah terbentuk.
- **Menyimpan material tidak lagi memalsukan riwayat harga.** Sebelumnya membetulkan typo
  pada nama pun menghasilkan satu "titik harga" baru bertanggal hari itu.
- Dokumen [catatan-tabel-katalog-harga.md](catatan-tabel-katalog-harga.md) mencatat apa yang
  dilakukan dan tidak dilakukan terhadap tabel harga jasa.

## 28 Juli 2026 — `d5ca3ea` dan `8d1c8e1`

Langkah 1 roadmap: tab Katalog Material.

- Tabel `supplier`, `sumber_daya`, dan `sumber_daya_harga`, beserta tampilan katalognya.
- Kolom kapal, mata uang, dan tahun pembelian.
- Kolom kode dihapus — part number asli lebih pas ditaruh di spesifikasi.

## 27 Juli 2026 — `009af0e` dan `70305c4`

- Login dipindah sepenuhnya ke Portal; aplikasi ini hanya memverifikasi token.
- Perombakan tampilan dan pemindahan konfigurasi ke variabel lingkungan.
