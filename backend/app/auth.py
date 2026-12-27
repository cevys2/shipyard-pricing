import hashlib
import hmac
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy import text

from app.config import settings
from app.database import engine

security = HTTPBearer(auto_error=False)


def sidik_password(password_hash: str) -> str:
    """Penanda password yang sedang berlaku (klaim `pv` di token).

    Rumusnya HARUS sama persis dengan `sidik_password()` di backend/app/auth.py milik Portal,
    yang menulisnya ke token waktu login.
    """
    return hmac.new(
        settings.jwt_secret.encode(), password_hash.encode(), hashlib.sha256
    ).hexdigest()[:32]


def get_current_user(
    creds: Annotated[HTTPAuthorizationCredentials | None, Depends(security)],
) -> dict:
    """Baca token dari Portal, lalu cocokkan dengan akun dan aksesnya yang SEKARANG.

    Token berlaku 12 jam dan cuma membuktikan siapa yang login. Akun yang dihapus, password
    yang diganti, dan akses yang dicabut di Portal ("Kelola akses") baru terlihat di database
    -- `users`, `apps`, dan `user_app_access` milik Portal, di Postgres yang sama. Repo ini
    cuma membacanya.
    """
    if not creds or creds.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    try:
        payload = jwt.decode(
            creds.credentials, settings.jwt_secret, algorithms=[settings.jwt_algorithm]
        )
    except JWTError as e:
        raise HTTPException(status_code=401, detail="Invalid or expired token") from e

    username = payload.get("sub")
    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")
    with engine.connect() as conn:
        row = conn.execute(
            text(
                """
                SELECT u.password_hash, u.role,
                       EXISTS (
                           SELECT 1 FROM user_app_access uaa
                           JOIN apps a ON a.id = uaa.app_id
                           WHERE uaa.username = u.username AND a.key = :app
                       )
                FROM users u WHERE u.username = :u
                """
            ),
            {"u": username, "app": settings.portal_app_key},
        ).fetchone()
    # Token yang terbit sebelum Portal menulis `pv` tidak membawanya, dan habis sendiri dalam
    # 8 jam. Akun dan aksesnya tetap diperiksa.
    pv = payload.get("pv")
    if not row or (pv is not None and not hmac.compare_digest(str(pv), sidik_password(row[0]))):
        raise HTTPException(status_code=401, detail="Sesi sudah tidak berlaku. Silakan masuk lagi.")
    role, punya_akses = row[1], row[2]
    # Admin membuka semua aplikasi tanpa perlu dicentang, sama seperti di Portal.
    if role != "admin" and not punya_akses:
        # `code` dibaca layar (lib/api.ts) untuk membedakannya dari 403 "Admin only".
        raise HTTPException(
            status_code=403,
            detail={
                "code": "tanpa_akses",
                "message": "Akunmu belum dibukakan akses ke Katalog Harga. Hubungi admin.",
            },
        )
    return {"username": username, "role": role}


def require_admin(user: Annotated[dict, Depends(get_current_user)]) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user
