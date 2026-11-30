-- 0002_contact_table.sql — 联系表单（平台 schema：shipsite_contact_messages）
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  created_at TEXT
);
