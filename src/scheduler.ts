import cron from 'node-cron';
import { Client } from '@line/bot-sdk';
import { getPendingReminders, removeSentReminders } from './reminderStorage';

export function initializeScheduler(): void {
  const client = new Client({
    channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN || '',
  });
  // Check for reminders every minute
  cron.schedule('* * * * *', async () => {
    try {
      const pendingReminders = getPendingReminders();
      
      if (pendingReminders.length === 0) {
        return;
      }

      console.log(`⏰ Processing ${pendingReminders.length} pending reminder(s)...`);

      const sentReminderIds: string[] = [];

      // Send each reminder
      for (const reminder of pendingReminders) {
        try {
          await client.pushMessage(reminder.userId, {
            type: 'text',
            text: `⏰ REMINDER!\n\n📝 ${reminder.text}\n\n🕐 Set for: ${new Date(reminder.time).toLocaleString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit' 
            })}`,
          });
          console.log(`✅ Sent reminder ${reminder.id} to user ${reminder.userId}`);
          sentReminderIds.push(reminder.id);
        } catch (error) {
          console.error(`❌ Error sending reminder ${reminder.id}:`, error);
        }
      }

      // Remove sent reminders from storage
      if (sentReminderIds.length > 0) {
        removeSentReminders(sentReminderIds);
        console.log(`🗑️  Removed ${sentReminderIds.length} sent reminder(s)`);
      }
    } catch (error) {
      console.error('Error in scheduler:', error);
    }
  });

  console.log('✅ Reminder scheduler initialized (checking every minute)');
}
