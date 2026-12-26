"""Setup tes: SELALU ke Postgres lokal, tidak pernah ke produksi.

`DATABASE_URL` di-set SEBELUM modul aplikasi diimpor, karena `app.database` membuat engine
saat modul dimuat. Kalau di-set belakangan, engine sudah terlanjur menunjuk ke Railway.
"""

import os

import pytest

TEST_DB_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql://postgres@127.0.0.1:5432/shipyard_test"
)

# Palang pengaman: kalau URL tesnya entah bagaimana menunjuk ke host jauh, hentikan
# sebelum satu baris pun ditulis.
_RAGU = ("railway", "rlwy.net", "proxy.rlwy", "amazonaws", "supabase")
if any(t in TEST_DB_URL.lower() for t in _RAGU):
    raise RuntimeError(
        f"TEST_DATABASE_URL menunjuk ke host jauh ({TEST_DB_URL!r}). "
        "Tes ini hanya boleh jalan di Postgres lokal."
    )

os.environ["DATABASE_URL"] = TEST_DB_URL
os.environ.setdefault("JWT_SECRET", "rahasia-tes-saja")

from sqlalchemy import text  # noqa: E402

from app.database import (  # noqa: E402
    engine,
    ensure_kategori_table,
    ensure_katalog_kolom_rincian,
)


@pytest.fixture(scope="session", autouse=True)
def kolom_rincian_siap():
    """Kolom nullable tambahan di `tabel_katalog_harga`, sekali per sesi tes.

    Sama persis dengan yang dilakukan `main.py` waktu app start. Tanpa ini, database tes
    lokal tertinggal dari kode -- setiap INSERT katalog akan gagal di kolom yang belum
    ada, dan errornya menuding tesnya, bukan setup DB-nya.
    """
    ensure_katalog_kolom_rincian()
    # INSERT katalog me-resolve `kategori_id` lewat `kategori_alias`, jadi keduanya harus ada.
    ensure_kategori_table()


@pytest.fixture(scope="session", autouse=True)
def tabel_portal_siap():
    """Tabel login milik Portal, ditiru dari `ensure_*` di repo dukuh-raya-portal.

    Di produksi ketiganya sudah ada di Postgres yang sama; repo ini cuma membacanya.
    """
    with engine.begin() as conn:
        for ddl in (
            """CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY, username VARCHAR(50) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL, role VARCHAR(20) NOT NULL DEFAULT 'user')""",
            """CREATE TABLE IF NOT EXISTS apps (
                id SERIAL PRIMARY KEY, key VARCHAR(50) UNIQUE NOT NULL, name VARCHAR(100) NOT NULL,
                description TEXT NOT NULL DEFAULT '', icon VARCHAR(50) NOT NULL DEFAULT 'LayoutGrid',
                base_url TEXT NOT NULL, is_active BOOLEAN NOT NULL DEFAULT TRUE,
                sort_order INTEGER NOT NULL DEFAULT 0)""",
            """CREATE TABLE IF NOT EXISTS user_app_access (
                id SERIAL PRIMARY KEY, username VARCHAR(50) NOT NULL,
                app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
                role VARCHAR(20) NOT NULL DEFAULT 'user', UNIQUE (username, app_id))""",
            """INSERT INTO apps (key, name, base_url) VALUES
                ('shipyard-pricing', 'Katalog Harga', 'http://localhost:5173'),
                ('app-lain', 'App Lain', 'http://localhost:5199')
                ON CONFLICT DO NOTHING""",
            # Pemilik token di tes-tes endpoint.
            """INSERT INTO users (username, password_hash, role)
                VALUES ('tes@contoh.com', 'hash-tes', 'admin') ON CONFLICT DO NOTHING""",
        ):
            conn.execute(text(ddl))


@pytest.fixture(autouse=True)
def db_bersih():
    """Kosongkan tabel sebelum tiap tes supaya urutan tes tidak saling memengaruhi."""
    with engine.begin() as conn:
        conn.execute(text("TRUNCATE tabel_katalog_harga"))
        conn.execute(text("TRUNCATE audit_log RESTART IDENTITY"))
    yield


@pytest.fixture
def conn():
    with engine.begin() as c:
        yield c
