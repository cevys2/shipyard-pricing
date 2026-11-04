-- Role untuk server MCP (backend/mcp_baca.py): baca tabel harga saja.
-- Jalankan SEKALI di konsol Postgres Railway, sebagai postgres. Ganti <PASSWORD> dulu.
-- Tabel Portal (users, user_app_access, apps), audit_log, dan tabel cadangan sengaja tidak diberi.
-- Tabel baru TIDAK otomatis terbaca: tambahkan GRANT SELECT-nya di sini lalu jalankan.

CREATE ROLE mcp_baca LOGIN PASSWORD '<PASSWORD>';
GRANT CONNECT ON DATABASE railway TO mcp_baca;
GRANT USAGE ON SCHEMA public TO mcp_baca;
GRANT SELECT ON
  tabel_katalog_harga, kategori, kategori_alias, klien_induk,
  satuan, satuan_alias, supplier, sumber_daya, sumber_daya_harga,
  v_harga_terkini, ahsp, ahsp_komponen
TO mcp_baca;
ALTER ROLE mcp_baca SET default_transaction_read_only = on;
ALTER ROLE mcp_baca SET statement_timeout = '15s';
