import { io, Socket } from "socket.io-client";
import { ConnectionStatus } from "./types";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io({
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });
  }
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function onWhatsAppStatus(callback: (status: ConnectionStatus) => void): () => void {
  const s = getSocket();
  s.on("whatsapp:status", callback);
  return () => s.off("whatsapp:status", callback);
}

export function onWhatsAppQr(callback: (qr: string) => void): () => void {
  const s = getSocket();
  s.on("whatsapp:qr", callback);
  return () => s.off("whatsapp:qr", callback);
}

export function onMessageProgress(
  callback: (data: { phoneNumber: string; status: string; index: number; total: number }) => void
): () => void {
  const s = getSocket();
  s.on("message:progress", callback);
  return () => s.off("message:progress", callback);
}
