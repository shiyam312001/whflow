"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { ConnectionStatus } from "@/lib/types";
import { getSocket, onWhatsAppQr, onWhatsAppStatus } from "@/lib/socket";

export default function ConnectPage() {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSocket();
    fetchStatus();

    const unsubStatus = onWhatsAppStatus((s: ConnectionStatus) => {
      setStatus(s);
      if (s === "connected") {
        setQrCode(null);
      }
    });

    const unsubQr = onWhatsAppQr((qr: string | null) => {
      setQrCode(qr);
    });

    return () => {
      unsubStatus();
      unsubQr();
    };
  }, []);

  useEffect(() => {
    if (status !== "connecting" || qrCode) {
      return;
    }

    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, [status, qrCode]);

  const fetchStatus = async () => {
    try {
      const { data } = await api.get("/whatsapp");
      setStatus(data.status);
      setQrCode(data.qrCode);
      if (data.error) {
        setError(data.error);
      }
    } catch {
      setError("Failed to fetch WhatsApp status");
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    setError("");
    setStatus("connecting");
    try {
      const { data } = await api.post("/whatsapp");
      setStatus(data.status);
      if (data.qrCode) {
        setQrCode(data.qrCode);
      }
      if (data.error) {
        setError(data.error);
        if (data.status === "disconnected") {
          setStatus("disconnected");
        }
      }
    } catch {
      setStatus("disconnected");
      setError("Failed to initialize WhatsApp connection. Make sure the server is running with npm run dev.");
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    setError("");
    try {
      await api.delete("/whatsapp");
      setStatus("disconnected");
      setQrCode(null);
    } catch {
      setError("Failed to disconnect WhatsApp");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Connect WhatsApp</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Link your WhatsApp account by scanning the QR code
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="mx-auto max-w-lg">
        <div className="card text-center">
          <div className="mb-6 flex items-center justify-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Connection Status</h2>
            <StatusBadge status={status} />
          </div>

          {status === "connected" ? (
            <div className="py-8">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <svg className="h-10 w-10 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                Your WhatsApp is connected and ready to send messages.
              </p>
              <button
                onClick={handleDisconnect}
                disabled={loading}
                className="btn-secondary mt-6 text-red-600 dark:text-red-400"
              >
                {loading ? "Disconnecting..." : "Disconnect WhatsApp"}
              </button>
            </div>
          ) : status === "connecting" || qrCode ? (
            <div className="py-4">
              {qrCode ? (
                <>
                  <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                    Open WhatsApp on your phone, go to Settings &gt; Linked Devices &gt; Link a Device, and scan this QR code.
                  </p>
                  <div className="mx-auto inline-block rounded-xl border-2 border-gray-200 bg-white p-4 dark:border-gray-700">
                    <Image
                      src={qrCode}
                      alt="WhatsApp QR Code"
                      width={280}
                      height={280}
                      unoptimized
                    />
                  </div>
                  <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                    QR code refreshes automatically. Keep this page open while scanning.
                  </p>
                </>
              ) : (
                <div className="py-8">
                  <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
                  <p className="text-gray-600 dark:text-gray-400">Initializing WhatsApp connection...</p>
                </div>
              )}
              <button
                onClick={handleDisconnect}
                disabled={loading}
                className="btn-secondary mt-6"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="py-8">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                <svg className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <p className="mb-6 text-gray-600 dark:text-gray-400">
                Connect your WhatsApp account to start sending bulk messages.
              </p>
              <button
                onClick={handleConnect}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? "Connecting..." : "Connect WhatsApp"}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 card">
          <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">Instructions</h3>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-brand-600">1.</span>
              Click &quot;Connect WhatsApp&quot; to generate a QR code
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-brand-600">2.</span>
              Open WhatsApp on your phone
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-brand-600">3.</span>
              Go to Settings &gt; Linked Devices &gt; Link a Device
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-brand-600">4.</span>
              Scan the QR code displayed on this page
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
