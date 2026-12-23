CREATE TABLE IF NOT EXISTS study_rooms(code TEXT PRIMARY KEY, owner_id TEXT NOT NULL, ends INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS study_members(code TEXT NOT NULL, owner_id TEXT NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY(code,owner_id));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS daily_snapshots(owner_id TEXT NOT NULL, day TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY(owner_id,day));
