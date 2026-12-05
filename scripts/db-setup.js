import { DatabaseSync } from 'node:sqlite';
import * as fs from 'node:fs';
import * as path from 'node:path';


// Connect to the database file
const db = new DatabaseSync(path.join(import.meta.dirname, '../', 'api', 'data.db'));

// Create the DB table
let query = `CREATE TABLE IF NOT EXISTS temp_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        logged_at TEXT,
        temp REAL,
        sensor_id INTEGER
    );
        
    CREATE INDEX IF NOT EXISTS index_temp_log_logged_at
    ON temp_log (logged_at);`

db.exec(query);

// Load the old date
const oldData = fs.readFileSync(path.join(import.meta.dirname, '../', 'api', 'log.txt'), 'utf8');



const entries = oldData
.split('\n').filter(entry => entry != '')
.map(entry => {
    const [date, temp] = entry.split(' - ');
    return {
        date: (new Date(date)).toISOString(),
        temp: Number(temp)
    }
})

// Build the insert query
const insertQuery = db.prepare('INSERT INTO temp_log (logged_at, temp, sensor_id) VALUES (?, ?, 1)');

// Add the data in a batch
db.exec('BEGIN');

try {
    for (let entry of entries) {
        insertQuery.run(entry.date, entry.temp);
    }
    db.exec("COMMIT");
    console.log("Successfully added data")
} catch(e) {
    db.exec("ROLLBACK");
    console.log("Error adding data")
}

db.close();

