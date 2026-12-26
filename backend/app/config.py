from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = ""
    # Dipakai mcp_baca.py saja: koneksi dengan role mcp_baca (SELECT ke tabel harga saja).
    mcp_database_url: str = ""
    # MUST match Portal backend's JWT_SECRET exactly - Portal issues the
    # token at login, shipyard-pricing only verifies it.
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    # Kolom `apps.key` milik app ini di Portal; dipakai mencocokkan centang "Kelola akses".
    portal_app_key: str = "shipyard-pricing"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    catalog_table: str = "tabel_katalog_harga"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
