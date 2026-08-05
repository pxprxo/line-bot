import { Client } from '@line/bot-sdk';
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN || '',
});

// Get user ID from command line argument
const userId = process.argv[2];

if (!userId) {
  console.log('❌ Usage: npm run test-message <USER_ID>');
  console.log('\n💡 To get your User ID:');
  console.log('   1. Send any message to your bot on LINE');
  console.log('   2. Check the server logs for "User ID: U..."');
  console.log('   3. Copy that User ID and use it here\n');
  process.exit(1);
}

async function sendTestMessage() {
  try {
    console.log(`📤 Sending test message to user: ${userId}`);
    
    await client.pushMessage(userId, {
      type: 'text',
      text: '👋 Hi! This is a test message from your LINE Reminder Bot!\n\n✨ I\'m working perfectly!\n\n🤖 Try sending me: "Buy milk tomorrow at 3pm"',
    });

    console.log('✅ Test message sent successfully!');
    console.log('📱 Check your LINE app to see the message');
  } catch (error: any) {
    console.error('❌ Error sending message:', error.message);
    if (error.statusCode === 400) {
      console.error('💡 The User ID might be invalid. Make sure it starts with "U"');
    }
  }
}

sendTestMessage();
