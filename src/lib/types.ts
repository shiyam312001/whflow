export type ConnectionStatus = "connected" | "disconnected" | "connecting";

export interface MessageLog {
  id: string;
  phoneNumber: string;
  message: string;
  status: "success" | "failed" | "pending";
  sentAt: string;
  error?: string;
}

export interface AppStats {
  totalMessagesSent: number;
  totalContacts: number;
  connectionStatus: ConnectionStatus;
}

export interface UserSession {
  email: string;
  token: string;
  loggedInAt: string;
}

export interface SendMessageResult {
  phoneNumber: string;
  status: "success" | "failed";
  error?: string;
}
