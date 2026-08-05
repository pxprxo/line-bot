import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(__dirname, '../reminders.db');
const db = new Database(DB_PATH);

console.log('📊 LINE Reminder Bot - Database Viewer\n');
console.log('Database:', DB_PATH, '\n');

// Get all reminders
const reminders = db.prepare(`
  SELECT 
    id,
    userId,
    text,
    datetime(time/1000, 'unixepoch', 'localtime') as reminder_time,
    datetime(createdAt/1000, 'unixepoch', 'localtime') as created_at
  FROM reminders 
  ORDER BY time
`).all();

if (reminders.length === 0) {
  console.log('📭 No reminders in database yet.\n');
  console.log('💡 Try creating a reminder by sending a message to your bot!');
  console.log('   Example: "Buy milk tomorrow at 3pm"\n');
} else {
  console.log(`📋 Total Reminders: ${reminders.length}\n`);
  console.log('═'.repeat(80));
  
  reminders.forEach((r: any, index: number) => {
    console.log(`\n${index + 1}. ID: ${r.id}`);
    console.log(`   User: ${r.userId}`);
    console.log(`   Text: ${r.text}`);
    console.log(`   Reminder Time: ${r.reminder_time}`);
    console.log(`   Created: ${r.created_at}`);
  });
  
  console.log('\n' + '═'.repeat(80));
}

// Get statistics by user
const userStats = db.prepare(`
  SELECT 
    userId,
    COUNT(*) as reminder_count
  FROM reminders 
  GROUP BY userId
`).all();

if (userStats.length > 0) {
  console.log('\n📊 Statistics by User:');
  userStats.forEach((stat: any) => {
    console.log(`   ${stat.userId}: ${stat.reminder_count} reminder(s)`);
  });
}

db.close();
