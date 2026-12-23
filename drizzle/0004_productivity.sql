CREATE TABLE IF NOT EXISTS productivity (owner_id TEXT NOT NULL, section TEXT NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY(owner_id,section));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS task_history (revision_id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id TEXT NOT NULL, task_id TEXT NOT NULL, snapshot TEXT NOT NULL, saved_at TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS history_owner_task ON task_history(owner_id,task_id,revision_id DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS shared_items (owner_id TEXT NOT NULL, task_id TEXT NOT NULL, recipient TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(owner_id,task_id,recipient));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS shared_recipient ON shared_items(recipient);
