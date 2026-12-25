import { DatabaseSync } from 'node:sqlite';
import * as path from 'node:path';

// Connect to the database file
const db = new DatabaseSync(path.join(import.meta.dirname, '../', 'api', 'data.db'));

// Add the uptime_ms column
let query = `ALTER TABLE temp_log
        ADD COLUMN uptime_ms INTEGER;`

db.exec(query);

// Add the rssi column
query = `ALTER TABLE temp_log
        ADD COLUMN rssi INTEGER;`

db.exec(query);

// Add the reset reason column
query = `ALTER TABLE temp_log
        ADD COLUMN reset_reason INTEGER;`

db.exec(query);