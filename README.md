# WhatsApp Assistant

This `venom-bot`-based project is a simple support bot that listens to incoming one-to-one WhatsApp messages and sends automatic replies based on predefined question patterns. Messages are logged, optionally forwarded to Telegram, and auto-replies can be disabled for specific users.

## Features

- Listens to individual messages
- Sends a welcome message to first-time users
- Finds the closest match based on question patterns in `src/message.json`
- Selects a random reply from the matched record
- Supports user-based auto-reply disable with the `!kapat` command
- Saves incoming and outgoing messages under the `logs/` directory
- Sends log lines to Telegram

## Project Structure

```text
.
├── logs/
├── src/
│   ├── bucksh0t.js
│   ├── config.js
│   └── message.json
├── package.json
└── README.md
```

## Requirements

- Node.js 18 or higher
- npm
- An active WhatsApp account
- An environment where you can log in via QR code

## Installation

```bash
npm install
```

## Configuration

### 1. Telegram settings

Edit [`src/config.js`](./src/config.js) for Telegram notifications:

```js
module.exports = {
  distance: 65,
  config: "90Number",
  telegram: "https://api.telegram.org/TOKEN/sendMessage?chat_id=CHAT"
}
```

- `distance`: Similarity threshold required to generate a response
- `telegram`: Telegram bot message endpoint
- `config`: An extra field that is currently not actively used in the code

You must enter your own bot token and `chat_id` in the `telegram` field.

### 2. Edit the question-answer data

In [`src/message.json`](./src/message.json), each record uses this structure:

```json
{
  "question": ["merhaba", "selam", "iyi gunler"],
  "answer": ["Merhaba, size nasil yardimci olabilirim?"]
}
```

- `question`: Different user messages representing the same intent
- `answer`: Replies that will be selected randomly when a match is found

## Run

Since the project does not define an `npm start` script, start the app directly:

```bash
node src/bucksh0t.js
```

On first run, you will be prompted to log in to WhatsApp using a QR code.

## How It Works

1. The bot opens a WhatsApp session using `venom-bot`.
2. Group messages and the bot's own messages are filtered out.
3. New users are saved to the local database.
4. A welcome and info message is sent on the first message.
5. Following messages are compared against patterns in `message.json`.
6. If similarity passes the `distance` threshold, an appropriate reply is sent.
7. If no match is found, a default fallback message is sent.
8. If the user sends `!kapat`, auto-replies are disabled for that person.

## Logging

- Log files are created under `logs/` during runtime
- Incoming and outgoing messages are saved separately
- The same log lines are also sent to Telegram

## Important Notes

- The Telegram URL comes with a placeholder; change it for real usage
- If the connection status leaves `CONNECTED`, the process exits
- The process is configured to stop automatically after 5 hours
- Although `whatsapp-web.js` is listed in `package.json`, it is not used in the current flow

## Development Ideas

- Add `.env` support
- Define an `npm start` script
- Use a stronger text matching algorithm
- Add an admin panel or web interface
- Improve testing and error handling

## License

According to [`package.json`](./package.json), this project is marked with the `ISC` license.
