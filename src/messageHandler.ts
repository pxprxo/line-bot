import { Client, MessageEvent } from '@line/bot-sdk';
import * as chrono from 'chrono-node';
import { addReminder, listReminders, deleteReminder } from './reminderStorage';

export async function handleMessage(event: MessageEvent, channelAccessToken: string): Promise<void> {
  const userId = event.source.userId;
  const messageText = event.message.type === 'text' ? event.message.text : '';

  if (!userId) return;

  // Log user ID for testing purposes
  console.log(`📨 Message from User ID: ${userId}`);

  // Create client for this specific message
  const lineClient = new Client({ channelAccessToken });

  try {
    // Handle commands
    if (messageText.toLowerCase().startsWith('list')) {
      await handleListReminders(lineClient, userId, event.replyToken);
      return;
    }

    if (messageText.toLowerCase().startsWith('delete ')) {
      await handleDeleteReminder(lineClient, userId, event.replyToken, messageText);
      return;
    }

    if (messageText.toLowerCase() === 'help') {
      await handleHelp(lineClient, event.replyToken);
      return;
    }

    if (messageText.toLowerCase() === 'bye' || messageText.toLowerCase() === 'goodbye') {
      await lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: '👋 Bye! Have a great day! Come back anytime you need a reminder. 😊',
      });
      return;
    }

    // Parse reminder from message
    await handleCreateReminder(lineClient, userId, event.replyToken, messageText);
  } catch (error) {
    console.error('Error handling message:', error);
    await lineClient.replyMessage(event.replyToken, {
      type: 'text',
      text: '❌ Sorry, something went wrong. Please try again.',
    });
  }
}

async function handleCreateReminder(
  client: Client,
  userId: string,
  replyToken: string,
  messageText: string
): Promise<void> {
  // Parse date/time from message using chrono
  const parsedDates = chrono.parse(messageText);

  if (parsedDates.length === 0) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: '⏰ I couldn\'t find a date/time in your message.\n\nExamples:\n• "Buy milk tomorrow at 3pm"\n• "Meeting on Friday at 10am"\n• "Call mom next Monday 2pm"\n\nType "help" for more info.',
    });
    return;
  }

  const parsedDate = parsedDates[0];
  const reminderTime = parsedDate.start.date();
  
  // Check if the time is in the past
  if (reminderTime < new Date()) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: '⚠️ That time is in the past! Please specify a future date and time.',
    });
    return;
  }

  // Extract the reminder text (remove the date/time part)
  const reminderText = messageText.replace(parsedDate.text, '').trim();

  if (!reminderText) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: '📝 Please tell me what you want to be reminded about!\n\nExample: "Buy milk tomorrow at 3pm"',
    });
    return;
  }

  // Save the reminder
  const reminder = addReminder(userId, reminderText, reminderTime);

  await client.replyMessage(replyToken, {
    type: 'text',
    text: `✅ Reminder set!\n\n📝 "${reminderText}"\n⏰ ${reminderTime.toLocaleString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    })}\n\n🆔 ID: ${reminder.id}`,
  });
}

async function handleListReminders(
  client: Client,
  userId: string,
  replyToken: string
): Promise<void> {
  const reminders = listReminders(userId);

  if (reminders.length === 0) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: '📭 You have no active reminders.\n\nCreate one by telling me what and when!\nExample: "Buy milk tomorrow at 3pm"',
    });
    return;
  }

  const reminderList = reminders
    .map((r, index) => 
      `${index + 1}. 📝 ${r.text}\n   ⏰ ${new Date(r.time).toLocaleString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      })}\n   🆔 ${r.id}`
    )
    .join('\n\n');

  await client.replyMessage(replyToken, {
    type: 'text',
    text: `📋 Your Reminders (${reminders.length}):\n\n${reminderList}\n\nTo delete: "delete [ID]"`,
  });
}

async function handleDeleteReminder(
  client: Client,
  userId: string,
  replyToken: string,
  messageText: string
): Promise<void> {
  const reminderId = messageText.replace(/delete\s+/i, '').trim();

  if (!reminderId) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: '⚠️ Please specify the reminder ID.\nExample: "delete 1234"',
    });
    return;
  }

  const success = deleteReminder(userId, reminderId);

  if (success) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: `✅ Reminder ${reminderId} deleted!`,
    });
  } else {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: `❌ Reminder ${reminderId} not found.`,
    });
  }
}

async function handleHelp(client: Client, replyToken: string): Promise<void> {
  await client.replyMessage(replyToken, {
    type: 'text',
    text: `🤖 LINE Reminder Bot Help

📝 Create Reminder:
Just tell me what and when!
• "Buy milk tomorrow at 3pm"
• "Meeting on Friday at 10am"
• "Call mom next Monday 2pm"

📋 Commands:
• list - Show all reminders
• delete [ID] - Delete a reminder
• help - Show this message
• bye - Say goodbye

💡 Tip: I understand natural language dates and times!`,
  });
}
