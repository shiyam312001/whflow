const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error("Error handling request:", err);
      res.statusCode = 500;
      res.end("Internal Server Error");
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  global.io = io;

  const { getWhatsAppService } = require("./whatsapp-service");
  const whatsappService = getWhatsAppService();
  global.getWhatsAppService = getWhatsAppService;
  global.whatsappServiceInstance = whatsappService;
  whatsappService.setSocketServer(io);

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    const whatsapp = getWhatsAppService();

    socket.emit("whatsapp:status", whatsapp.getStatus());

    if (whatsapp.getQrCode()) {
      socket.emit("whatsapp:qr", whatsapp.getQrCode());
    }

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> WhatsFlow ready on http://${hostname}:${port}`);
  });
});
