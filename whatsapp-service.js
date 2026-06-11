const { Client, LocalAuth } = require("whatsapp-web.js");
const QRCode = require("qrcode");
const { randomUUID } = require("crypto");
const fs = require("fs");
const path = require("path");

function resolveChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    path.join(process.env.LOCALAPPDATA || "", "Google", "Chrome", "Application", "chrome.exe"),
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

const MESSAGE_DELAY_MS = 5000;

const QR_WAIT_TIMEOUT_MS = 90000;

class WhatsAppService {
  constructor() {
    this.client = null;
    this.status = "disconnected";
    this.qrCode = null;
    this.qrDataUrl = null;
    this.lastError = null;
    this.io = null;
    this.messageLogs = [];
    this.totalMessagesSent = 0;
    this.contactSet = new Set();
    this.isInitializing = false;
    this.qrWaiters = [];
  }

  setSocketServer(io) {
    this.io = io;
  }

  emit(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  getStatus() {
    return this.status;
  }

  getQrCode() {
    return this.qrDataUrl;
  }

  getLastError() {
    return this.lastError;
  }

  resolveQrWaiters(qrDataUrl) {
    const waiters = this.qrWaiters.splice(0);
    for (const { resolve, timer } of waiters) {
      if (timer) clearTimeout(timer);
      resolve(qrDataUrl);
    }
  }

  rejectQrWaiters(error) {
    const waiters = this.qrWaiters.splice(0);
    for (const { reject, timer } of waiters) {
      if (timer) clearTimeout(timer);
      reject(error);
    }
  }

  waitForQrOrReady(timeoutMs = QR_WAIT_TIMEOUT_MS) {
    if (this.qrDataUrl) {
      return Promise.resolve(this.qrDataUrl);
    }
    if (this.status === "connected") {
      return Promise.resolve(null);
    }

    return new Promise((resolve, reject) => {
      const entry = { resolve, reject };
      this.qrWaiters.push(entry);

      const timer = setTimeout(() => {
        const index = this.qrWaiters.indexOf(entry);
        if (index !== -1) {
          this.qrWaiters.splice(index, 1);
          reject(
            new Error(
              "QR code generation timed out. Delete .wwebjs_auth and .wwebjs_cache, then restart with npm run dev."
            )
          );
        }
      }, timeoutMs);

      entry.timer = timer;
    });
  }

  getStats() {
    return {
      totalMessagesSent: this.totalMessagesSent,
      totalContacts: this.contactSet.size,
      connectionStatus: this.status,
    };
  }

  getLogs() {
    return [...this.messageLogs].reverse();
  }

  async initialize() {
    if (this.client || this.isInitializing) {
      try {
        const qrCode = await this.waitForQrOrReady(15000);
        return {
          status: this.status,
          qrCode: qrCode || this.qrDataUrl,
          error: this.lastError,
        };
      } catch (err) {
        return {
          status: this.status,
          qrCode: this.qrDataUrl,
          error: err instanceof Error ? err.message : String(err),
        };
      }
    }

    this.isInitializing = true;
    this.status = "connecting";
    this.lastError = null;
    this.emit("whatsapp:status", this.status);

    this.client = new Client({
      authStrategy: new LocalAuth({ dataPath: ".wwebjs_auth" }),
      webVersionCache: {
        type: "remote",
        remotePath:
          "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/{version}.html",
      },
      puppeteer: {
        headless: true,
        executablePath: resolveChromeExecutable(),
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--disable-gpu",
        ],
      },
    });

    this.client.on("qr", async (qr) => {
      this.qrCode = qr;
      try {
        this.qrDataUrl = await QRCode.toDataURL(qr, { width: 280, margin: 2 });
        this.emit("whatsapp:qr", this.qrDataUrl);
        this.resolveQrWaiters(this.qrDataUrl);
      } catch (err) {
        console.error("QR generation error:", err);
        this.lastError = err instanceof Error ? err.message : String(err);
        this.rejectQrWaiters(err);
      }
    });

    this.client.on("authenticated", () => {
      console.log("WhatsApp authenticated");
    });

    this.client.on("ready", () => {
      console.log("WhatsApp client ready");
      this.status = "connected";
      this.qrCode = null;
      this.qrDataUrl = null;
      this.isInitializing = false;
      this.lastError = null;
      this.resolveQrWaiters(null);
      this.emit("whatsapp:status", this.status);
      this.emit("whatsapp:qr", null);
    });

    this.client.on("disconnected", (reason) => {
      console.log("WhatsApp disconnected:", reason);
      this.status = "disconnected";
      this.client = null;
      this.isInitializing = false;
      this.rejectQrWaiters(new Error(`Disconnected: ${reason}`));
      this.emit("whatsapp:status", this.status);
    });

    this.client.on("auth_failure", (msg) => {
      console.error("WhatsApp auth failure:", msg);
      this.status = "disconnected";
      this.isInitializing = false;
      this.lastError = String(msg);
      this.rejectQrWaiters(new Error(String(msg)));
      this.emit("whatsapp:status", this.status);
    });

    this.client.on("loading_screen", (percent, message) => {
      console.log(`WhatsApp loading: ${percent}% - ${message}`);
    });

    this.client.initialize().catch((err) => {
      console.error("WhatsApp init error:", err);
      this.status = "disconnected";
      this.isInitializing = false;
      let message = err instanceof Error ? err.message : String(err);
      if (message.includes("Could not find Chrome")) {
        message +=
          " Install Google Chrome, or set CHROME_PATH to your browser executable.";
      }
      this.lastError = message;
      this.client = null;
      this.rejectQrWaiters(new Error(message));
      this.emit("whatsapp:status", this.status);
    });

    try {
      const qrCode = await this.waitForQrOrReady();
      return {
        status: this.status,
        qrCode: qrCode || this.qrDataUrl,
        error: this.lastError,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.lastError = message;
      return {
        status: this.status,
        qrCode: this.qrDataUrl,
        error: message,
      };
    }
  }

  async disconnect() {
    if (this.client) {
      try {
        await this.client.destroy();
      } catch (err) {
        console.error("Disconnect error:", err);
      }
      this.client = null;
    }
    this.status = "disconnected";
    this.qrCode = null;
    this.qrDataUrl = null;
    this.isInitializing = false;
    this.emit("whatsapp:status", this.status);
    this.emit("whatsapp:qr", null);
  }

  formatPhoneNumber(number) {
    const cleaned = number.replace(/\D/g, "");
    return `${cleaned}@c.us`;
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async sendBulkMessages(phoneNumbers, message) {
    if (this.status !== "connected" || !this.client) {
      throw new Error("WhatsApp is not connected. Please scan the QR code first.");
    }

    const results = [];
    const total = phoneNumbers.length;

    for (let i = 0; i < phoneNumbers.length; i++) {
      const phoneNumber = phoneNumbers[i].trim();
      if (!phoneNumber) continue;

      const logEntry = {
        id: randomUUID(),
        phoneNumber,
        message,
        status: "pending",
        sentAt: new Date().toISOString(),
      };

      this.messageLogs.push(logEntry);
      this.contactSet.add(phoneNumber);

      try {
        const chatId = this.formatPhoneNumber(phoneNumber);
        await this.client.sendMessage(chatId, message);

        logEntry.status = "success";
        this.totalMessagesSent++;
        results.push({ phoneNumber, status: "success" });

        this.emit("message:progress", {
          phoneNumber,
          status: "success",
          index: i + 1,
          total,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to send message";
        logEntry.status = "failed";
        logEntry.error = errorMessage;
        results.push({ phoneNumber, status: "failed", error: errorMessage });

        this.emit("message:progress", {
          phoneNumber,
          status: "failed",
          index: i + 1,
          total,
        });
      }

      if (i < phoneNumbers.length - 1) {
        await this.delay(MESSAGE_DELAY_MS);
      }
    }

    return results;
  }
}

let instance = null;

function getWhatsAppService() {
  if (global.whatsappServiceInstance) {
    return global.whatsappServiceInstance;
  }
  if (!instance) {
    instance = new WhatsAppService();
    global.whatsappServiceInstance = instance;
  }
  return instance;
}

module.exports = { getWhatsAppService, WhatsAppService };
