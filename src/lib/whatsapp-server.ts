import { ConnectionStatus, MessageLog, SendMessageResult } from "./types";



declare global {

  // Set by server.js so API routes share the same WhatsApp singleton as Socket.io.

  var getWhatsAppService: (() => WhatsAppServiceInstance) | undefined;

  var whatsappServiceInstance: WhatsAppServiceInstance | undefined;

}



export interface WhatsAppServiceInstance {

  getStatus(): ConnectionStatus;

  getQrCode(): string | null;

  getLastError(): string | null;

  getStats(): {

    totalMessagesSent: number;

    totalContacts: number;

    connectionStatus: ConnectionStatus;

  };

  getLogs(): MessageLog[];

  initialize(): Promise<{

    status: ConnectionStatus;

    qrCode: string | null;

    error?: string | null;

  }>;

  disconnect(): Promise<void>;

  sendBulkMessages(

    phoneNumbers: string[],

    message: string

  ): Promise<SendMessageResult[]>;

  setSocketServer(io: unknown): void;

}



export function getWhatsAppService(): WhatsAppServiceInstance {

  if (global.whatsappServiceInstance) {

    return global.whatsappServiceInstance;

  }



  if (global.getWhatsAppService) {

    const service = global.getWhatsAppService();

    global.whatsappServiceInstance = service;

    return service;

  }



  throw new Error(

    "WhatsApp service is unavailable. Start the app with npm run dev (node server.js), not next dev."

  );

}

