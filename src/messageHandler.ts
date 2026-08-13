import { Client, MessageEvent } from '@line/bot-sdk';
import * as chrono from 'chrono-node';
import { addReminder, listReminders, deleteReminder } from './reminderStorage';

// Helper function to detect if text contains primarily English characters
function isEnglish(text: string): boolean {
  // Check if at least 70% of characters are ASCII (English-like)
  const asciiChars = text.match(/[\x00-\x7F]/g) || [];
  return asciiChars.length / text.length >= 0.7;
}

// Helper function to get user display name
async function getUserName(client: Client, userId: string): Promise<string> {
  try {
    const profile = await client.getProfile(userId);
    return profile.displayName;
  } catch (error) {
    return 'there';
  }
}

export async function handleMessage(event: MessageEvent, channelAccessToken: string): Promise<void> {
  const userId = event.source.userId;
  const messageText = event.message.type === 'text' ? event.message.text : '';

  if (!userId) return;

  // Log user ID for testing purposes
  console.log(`📨 Message from User ID: ${userId}`);

  // Create client for this specific message
  const lineClient = new Client({ channelAccessToken });

  try {
    const lowerText = messageText.toLowerCase().trim();
    
    // Handle greetings
    if (lowerText === 'hey' || lowerText === 'hi' || lowerText === 'hello' || lowerText === 'hii') {
      const userName = await getUserName(lineClient, userId);
      await lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: `How're ${userName} today? What can I do for you?`,
      });
      return;
    }

    // Handle goodbye
    if (lowerText === 'bye' || lowerText === 'goodbye') {
      await lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: 'Good chat! See you next time.',
      });
      return;
    }

    // Handle commands
    if (lowerText.startsWith('list')) {
      await handleListReminders(lineClient, userId, event.replyToken);
      return;
    }

    if (lowerText.startsWith('delete ')) {
      await handleDeleteReminder(lineClient, userId, event.replyToken, messageText);
      return;
    }

    if (lowerText === 'help') {
      await handleHelp(lineClient, event.replyToken);
      return;
    }

    // Check if message is in English
    if (!isEnglish(messageText)) {
      await lineClient.replyMessage(event.replyToken, {
        type: 'text',
        text: 'Sorry, I only speak English ;-;',
      });
      return;
    }

    // Parse reminder from message
    await handleCreateReminder(lineClient, userId, event.replyToken, messageText);
  } catch (error) {
    console.error('Error handling message:', error);
    await lineClient.replyMessage(event.replyToken, {
      type: 'text',
      text: '🥲 Sorry, I don\'t understand what you said...',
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
    // Get user name for personalized response
    const userName = await getUserName(client, userId);
    await client.replyMessage(replyToken, {
      type: 'text',
      text: `Can you please give me more detail? What do you want me to remind you ${userName} :)?`,
    });
    return;
  }

  const parsedDate = parsedDates[0];
  const reminderTime = parsedDate.start.date();
  
  // Check if the time is in the past
  if (reminderTime < new Date()) {
    await client.replyMessage(replyToken, {
      type: 'text',
      text: '⚠️ That time is passed! Please specify a future date and time.',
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
    text: `Got it! I'll remind you to "${reminderText}" on ${reminderTime.toLocaleString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    })} at ${reminderTime.toLocaleString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    })} 👍`,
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
