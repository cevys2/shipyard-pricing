"""Total di layar impor docking cuma menjumlahkan baris yang dijumlahkan berkasnya sendiri.

Keluhan Lutfi, 9 Desember 2026: impor Biaya Docking Jeeva Samudera menunjukkan Rp
423.133.000, padahal TOTAL di berkasnya Rp 400.000.000. Selisihnya baris "Included biaya
docking 4 hari pertama" dan "Total Biaya Lihat Realisasi": punya harga satuan, tapi kolom
Jumlah-nya kosong dan memang tidak ikut TOTAL.

Aturannya dibaca dari KOLOM JUMLAH, bukan dari kata "included" -- jadi tidak ada daftar
kata kunci yang bisa bertabrakan. Diuji ke enam berkas asli (Jeeva, Prana, Celestia, El
Aleph 2025 & 2026, Draft Bill Celestia) dan totalnya persis sama dengan berkas.

Tata kolom berkas contoh sama dengan `test_docking_volume.py`.
"""

from tests.test_docking_volume import _baris, _induk


def test_baris_tanpa_angka_di_kolom_jumlah_tidak_ikut_total():
    induk = _induk([
        _baris(c0=1, c1="Docking", c12=4, c13="Hari", c14=50_000_000, c15=200_000_000),
        _baris(c0=2, c1="Kapal masuk dan keluar dock", c12=1, c13="Ls", c14=5_000_000,
               c17="Included biaya docking 4 hari pertama"),
    ])

    assert [i["ikut_jumlah"] for i in induk] == [True, False]
    total = sum(i["volume"] * i["harga"] for i in induk if i["ikut_jumlah"])
    assert total == 200_000_000


def test_baris_yang_tidak_ikut_total_tetap_dibaca_dengan_harganya():
    """Harga satuannya acuan yang sah: barisnya tidak boleh hilang dari impor."""
    (item,) = _induk([
        _baris(c0=1, c1="Keel block", c12=1, c13="Unit", c14=750_000),
    ])

    assert item["harga"] == 750_000
    assert item["ikut_jumlah"] is False


def test_jumlah_nol_dianggap_tidak_ikut():
    (item,) = _induk([
        _baris(c0=1, c1="Floating", c12=1, c13="Hari", c14=1_500_000, c15=0),
    ])

    assert item["ikut_jumlah"] is False


def test_harga_dari_kolom_jumlah_saja_tetap_ikut():
    """Harga satuan kosong, Jumlah terisi: harganya Jumlah / Qty, dan jelas ikut total."""
    (item,) = _induk([
        _baris(c0=1, c1="Docking report", c12=2, c13="Set", c15=10_000_000),
    ])

    assert item["harga"] == 5_000_000
    assert item["ikut_jumlah"] is True
