"""Akun dan centang "Kelola akses" di Portal harus benar-benar mengunci Katalog Harga.

Sebelumnya backend cuma memeriksa tanda tangan token: akun yang aksesnya dicabut tetap bisa
membuka lewat alamat langsung, dan akun yang dihapus atau diganti password-nya tetap bisa
dipakai sampai token 8 jamnya habis.
"""

import time

import pytest
from fastapi.testclient import TestClient
from jose import jwt
from sqlalchemy import text

from app.auth import sidik_password
from app.config import settings
from app.database import engine
from app.main import app

HASH = "hash-awal"


def _sql(sql: str, **params):
    with engine.begin() as c:
        c.execute(text(sql), params)


def _beri_akses(key: str):
    _sql(
        "INSERT INTO user_app_access (username, app_id) SELECT 'budi', id FROM apps WHERE key = :k",
        k=key,
    )


@pytest.fixture(autouse=True)
def budi():
    def hapus():
        _sql("DELETE FROM user_app_access WHERE username = 'budi'")
        _sql("DELETE FROM users WHERE username = 'budi'")

    hapus()
    _sql("INSERT INTO users (username, password_hash, role) VALUES ('budi', :h, 'user')", h=HASH)
    yield
    hapus()


def _buka(path: str = "/catalog/filters", **klaim):
    isi = {"sub": "budi", "role": "user", "exp": int(time.time()) + 600, "pv": sidik_password(HASH)}
    isi.update(klaim)
    isi = {k: v for k, v in isi.items() if v is not None}
    token = jwt.encode(isi, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    return TestClient(app).get(path, headers={"Authorization": f"Bearer {token}"})


def test_yang_dicentang_bisa_masuk():
    _beri_akses("shipyard-pricing")
    assert _buka().status_code == 200


def test_tanpa_centang_ditolak():
    r = _buka()
    assert r.status_code == 403
    assert r.json()["detail"]["code"] == "tanpa_akses"


def test_centang_app_lain_tidak_berlaku_di_sini():
    _beri_akses("app-lain")
    assert _buka().status_code == 403


def test_akses_dicabut_langsung_berlaku():
    _beri_akses("shipyard-pricing")
    assert _buka().status_code == 200
    _sql("DELETE FROM user_app_access WHERE username = 'budi'")
    assert _buka().status_code == 403


def test_admin_tidak_perlu_dicentang():
    _sql("UPDATE users SET role = 'admin' WHERE username = 'budi'")
    assert _buka().status_code == 200


def test_akun_dihapus_ditolak():
    _beri_akses("shipyard-pricing")
    _sql("DELETE FROM user_app_access WHERE username = 'budi'")
    _sql("DELETE FROM users WHERE username = 'budi'")
    assert _buka().status_code == 401


def test_password_diganti_token_lama_ditolak():
    _beri_akses("shipyard-pricing")
    _sql("UPDATE users SET password_hash = 'hash-baru' WHERE username = 'budi'")
    assert _buka().status_code == 401
    assert _buka(pv=sidik_password("hash-baru")).status_code == 200


def test_token_lama_tanpa_pv_masih_jalan_tapi_aksesnya_diperiksa():
    assert _buka(pv=None).status_code == 403
    _beri_akses("shipyard-pricing")
    assert _buka(pv=None).status_code == 200


def test_role_dari_database_bukan_dari_token():
    _beri_akses("shipyard-pricing")
    r = _buka("/ahsp", role="admin")
    assert r.status_code == 403
    assert r.json()["detail"] == "Admin only"


def test_rumus_sidik_sama_dengan_portal(monkeypatch):
    """Nilai tetap dari rumus Portal. Kalau tes ini merah, rumus di repo dukuh-raya-portal
    harus diubah bersamaan -- kalau tidak, semua orang tertolak di sini."""
    monkeypatch.setattr(settings, "jwt_secret", "rahasia-tes-saja")
    assert sidik_password("abc") == "d8ec521603b3868fbf0cce53bb8e8abc"
