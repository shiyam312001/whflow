# WhatsFlow

A WhatsApp Bulk Messaging web application built with Next.js 15, Tailwind CSS, whatsapp-web.js, and Socket.io.

## Features

- Simple email/password authentication with local session storage
- WhatsApp QR code connection via whatsapp-web.js
- Real-time connection status updates via Socket.io
- Bulk messaging with 5-second delay between messages
- Per-number success/failure tracking
- Message logs with full history
- Modern SaaS dashboard UI with dark mode support
- Fully responsive (mobile + desktop)

## Tech Stack

- **Frontend:** Next.js 15 (App Router), Tailwind CSS, Axios
- **Backend:** Custom Node.js server with Socket.io
- **WhatsApp:** whatsapp-web.js with Puppeteer
- **Real-time:** Socket.io for QR code and status updates

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials

- **Email:** admin@whatsflow.com
- **Password:** admin123

## Usage

1. **Login** with the demo credentials
2. **Connect WhatsApp** — go to Connect WhatsApp, click Connect, and scan the QR code with your phone
3. **Send Bulk Messages** — paste phone numbers (one per line, with country code) and your message
4. **View Logs** — check message delivery history on the Logs page

## Project Structure

```
WhatsFlow/
├── server.js                  # Custom Next.js + Socket.io server
├── whatsapp-service.js        # WhatsApp client service (Node.js)
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   │   ├── auth/          # Login & verify
│   │   │   ├── whatsapp/      # WhatsApp connection
│   │   │   ├── messages/      # Send & logs
│   │   │   └── stats/         # Dashboard stats
│   │   ├── dashboard/         # Dashboard pages
│   │   │   ├── connect/       # QR code connection
│   │   │   ├── bulk-message/  # Bulk messaging
│   │   │   └── logs/          # Message logs
│   │   └── login/             # Login page
│   ├── components/            # Reusable UI components
│   ├── lib/                   # Auth, API, socket, types, whatsapp-server
```

## Phone Number Format

Enter numbers with country code, one per line, without the `+` sign:

```
919876543210
919876543211
14155551234
```

## Important Notes

- whatsapp-web.js uses Puppeteer (headless Chrome) — first run may take a moment to download Chromium
- WhatsApp session is persisted in `.wwebjs_auth/` directory
- Messages are sent with a 5-second delay to avoid rate limiting
- This is for educational/demo purposes — comply with WhatsApp Terms of Service

## License

MIT
