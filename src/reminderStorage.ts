import Database from 'better-sqlite3';
import path from 'path';

export interface Reminder {
  id: string;
  userId: string;
  text: string;
  time: Date;
  createdAt: Date;
}

const DB_PATH = path.join(__dirname, '../reminders.db');

// Initialize database
const db = new Database(DB_PATH);

// Create table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    text TEXT NOT NULL,
    time INTEGER NOT NULL,
    createdAt INTEGER NOT NULL
  );
  
  CREATE INDEX IF NOT EXISTS idx_userId ON reminders(userId);
  CREATE INDEX IF NOT EXISTS idx_time ON reminders(time);
`);

console.log('✅ SQLite database initialized:', DB_PATH);

// Generate a simple unique ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Add a new reminder
export function addReminder(userId: string, text: string, time: Date): Reminder {
  const reminder: Reminder = {
    id: generateId(),
    userId,
    text,
    time,
    createdAt: new Date(),
  };

  const stmt = db.prepare(`
    INSERT INTO reminders (id, userId, text, time, createdAt)
    VALUES (?, ?, ?, ?, ?)
  `);

  stmt.run(
    reminder.id,
    reminder.userId,
    reminder.text,
    reminder.time.getTime(),
    reminder.createdAt.getTime()
  );

  return reminder;
}

// Get all reminders for a user
export function listReminders(userId: string): Reminder[] {
  const stmt = db.prepare(`
    SELECT * FROM reminders 
    WHERE userId = ? 
    ORDER BY time ASC
  `);

  const rows = stmt.all(userId) as any[];

  return rows.map(row => ({
    id: row.id,
    userId: row.userId,
    text: row.text,
    time: new Date(row.time),
    createdAt: new Date(row.createdAt),
  }));
}

// Get all pending reminders (not yet sent)
export function getPendingReminders(): Reminder[] {
  const now = Date.now();
  
  const stmt = db.prepare(`
    SELECT * FROM reminders 
    WHERE time <= ? 
    ORDER BY time ASC
  `);

  const rows = stmt.all(now) as any[];

  return rows.map(row => ({
    id: row.id,
    userId: row.userId,
    text: row.text,
    time: new Date(row.time),
    createdAt: new Date(row.createdAt),
  }));
}

// Delete a reminder
export function deleteReminder(userId: string, reminderId: string): boolean {
  const stmt = db.prepare(`
    DELETE FROM reminders 
    WHERE id = ? AND userId = ?
  `);

  const result = stmt.run(reminderId, userId);
  return result.changes > 0;
}

// Remove sent reminders
export function removeSentReminders(reminderIds: string[]): void {
  if (reminderIds.length === 0) return;

  const placeholders = reminderIds.map(() => '?').join(',');
  const stmt = db.prepare(`
    DELETE FROM reminders 
    WHERE id IN (${placeholders})
  `);

  stmt.run(...reminderIds);
}

// Graceful shutdown
process.on('exit', () => {
  db.close();
});

process.on('SIGINT', () => {
  db.close();
  process.exit(0);
});
