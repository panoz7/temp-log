import { DatabaseSync } from 'node:sqlite';
import * as path from 'node:path';

// Connect to the database file
const db = new DatabaseSync(path.join(import.meta.dirname, '../', 'api', 'data.db'));

// Create the DB table
let query = `CREATE TABLE IF NOT EXISTS sensors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mac_address TEXT,
        name TEXT
    );`

db.exec(query);

// Add the currently running device
const insertQuery = db.prepare('INSERT INTO sensors (mac_address, name) VALUES (?, ?)');
insertQuery.run('esp32', 'Dining Room');

