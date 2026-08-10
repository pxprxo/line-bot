import express, { Request, Response } from 'express';
import { middleware, WebhookEvent, MessageEvent, TextMessage, Client } from '@line/bot-sdk';
import dotenv from 'dotenv';
import { handleMessage } from './messageHandler';
import { initializeScheduler } from './scheduler';

dotenv.config();

// LINE Bot configuration
const config = {
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN || '',
  channelSecret: process.env.CHANNEL_SECRET || '',
};

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize the reminder scheduler
initializeScheduler();

// Health check endpoint
app.get('/', (req: Request, res: Response) => {
  res.send('LINE Reminder Bot is running!');
});

// Test message endpoint - send a test message to yourself
app.get('/test-send/:userId', async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  
  try {
    const testClient = new Client(config);
    await testClient.pushMessage(userId, {
      type: 'text',
      text: '👋 Hi! This is a test message from your LINE Reminder Bot!\n\n✨ I\'m working perfectly!\n\n🤖 Try sending me:\n"Buy milk tomorrow at 3pm"',
    });
    
    res.send(`✅ Test message sent to user: ${userId}`);
  } catch (error: any) {
    res.status(500).send(`❌ Error: ${error.message}`);
  }
});

// Webhook endpoint
app.post('/webhook', middleware(config), async (req: Request, res: Response) => {
  const events: WebhookEvent[] = req.body.events;

  // Process all events
  await Promise.all(
    events.map(async (event: WebhookEvent) => {
      if (event.type === 'message' && event.message.type === 'text') {
        return handleMessage(event as MessageEvent, config.channelAccessToken);
      }
    })
  );

  res.status(200).send('OK');
});

// Start server
app.listen(PORT, () => {
  console.log(`🤖 LINE Reminder Bot is listening on port ${PORT}`);
  console.log(`📝 Webhook URL: http://localhost:${PORT}/webhook`);
  console.log(`⏰ Scheduler initialized and ready`);
});
