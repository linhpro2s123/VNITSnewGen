CREATE TABLE IF NOT EXISTS cms_projects (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cms_project_history (revision INTEGER PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TRIGGER IF NOT EXISTS cms_save_history BEFORE UPDATE ON cms_projects BEGIN
 INSERT OR IGNORE INTO cms_project_history(revision,payload,updated_at) VALUES(OLD.revision,OLD.payload,OLD.updated_at);
END;
