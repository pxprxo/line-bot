# LINE Reminder Bot 🤖⏰

A smart LINE chatbot that sets reminders based on natural language messages. Tell the bot what you want to be reminded about and when, and it'll send you a message at the right time!

## Features

✨ **Natural Language Parsing** - Just type "Buy milk tomorrow at 3pm" and it understands!
⏰ **Scheduled Reminders** - Automatically sends reminders at the specified time
📝 **Reminder Management** - List and delete your reminders
🔒 **User Isolation** - Each user's reminders are private

## Setup Instructions

### 1. Prerequisites

- Node.js (v18 or higher)
- A LINE Developer account
- LINE Messaging API channel created

### 2. LINE Developer Console Setup

1. Go to [LINE Developers Console](https://developers.line.biz/)
2. Create a new Messaging API channel (or use an existing one)
3. Get your **Channel Access Token** and **Channel Secret**:
   - Channel Access Token: In the Messaging API tab
   - Channel Secret: In the Basic Settings tab
4. Set the Webhook URL to your server (e.g., `https://your-domain.com/webhook`)
5. Enable "Use webhook" in the Messaging API settings
6. Disable "Auto-reply messages" (optional, but recommended)

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your LINE credentials:
```
CHANNEL_ACCESS_TOKEN=your_actual_channel_access_token
CHANNEL_SECRET=your_actual_channel_secret
PORT=3000
```

### 5. Run the Bot

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm run build
npm start
```

The bot will start on port 3000 (or your configured PORT).

## Usage

### Create a Reminder

Just send a message with what you want to be reminded about and when:

- "Buy milk tomorrow at 3pm"
- "Meeting on Friday at 10am"
- "Call mom next Monday 2pm"
- "Dentist appointment on Dec 25 at 2:30pm"

The bot understands natural language dates and times!

### List Reminders

Send: `list`

### Delete a Reminder

Send: `delete [reminder-id]`

Example: `delete abc123`

### Get Help

Send: `help`

## Deployment

### Deploy to Production

For production deployment, you'll need to:

1. **Host your server** on a platform like:
   - Heroku
   - Railway
   - AWS EC2
   - DigitalOcean
   - Google Cloud Run
   - Any VPS with Node.js support

2. **Use HTTPS** - LINE requires a webhook URL with HTTPS

3. **Update webhook URL** in LINE Developer Console

4. **Set environment variables** on your hosting platform

### Using ngrok for Local Testing

For local development, use [ngrok](https://ngrok.com/) to expose your local server:

```bash
# Start your bot
npm run dev

# In another terminal, start ngrok
ngrok http 3000
```

Copy the HTTPS URL from ngrok (e.g., `https://abc123.ngrok.io`) and set it as your webhook URL in LINE Developer Console (add `/webhook` at the end).

## Project Structure

```
line-reminder-bot/
├── src/
│   ├── index.ts              # Main server and webhook endpoint
│   ├── messageHandler.ts     # Message processing and commands
│   ├── reminderStorage.ts    # Reminder data management
│   └── scheduler.ts          # Cron job for sending reminders
├── .env                      # Environment variables (not in git)
├── .env.example             # Environment template
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript configuration
└── README.md               # This file
```

## How It Works

1. **User sends a message** → LINE forwards it to your webhook
2. **Bot parses the message** → Extracts reminder text and time using chrono-node
3. **Stores the reminder** → Saves to `reminders.json`
4. **Scheduler checks every minute** → Looks for reminders that should be sent
5. **Sends reminder** → Uses LINE Push Message API
6. **Cleans up** → Removes sent reminders from storage

## Technologies Used

- **TypeScript** - Type-safe development
- **Express** - Web server
- **@line/bot-sdk** - Official LINE Bot SDK
- **chrono-node** - Natural language date/time parsing
- **node-cron** - Task scheduling
- **dotenv** - Environment configuration

## Troubleshooting

### Webhook not receiving messages
- Check that your webhook URL is correct in LINE Developer Console
- Ensure your server is publicly accessible (use ngrok for local testing)
- Verify webhook is enabled in LINE settings

### Reminders not being sent
- Check server logs for errors
- Verify `CHANNEL_ACCESS_TOKEN` is correct
- Ensure the scheduler is running (check console logs)

### Can't parse date/time
- Try being more specific: "tomorrow at 3pm" instead of "tomorrow"
- Include time with dates: "Friday at 2pm" instead of just "Friday"
- Check that the date is in the future

## License

ISC

## Support

For issues or questions, please check the [LINE Messaging API documentation](https://developers.line.biz/en/docs/messaging-api/).
