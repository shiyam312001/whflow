"use client";

import { FormEvent, useEffect, useState } from "react";
import axios from "axios";
import api from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { SendMessageResult } from "@/lib/types";
import { getSocket, onMessageProgress } from "@/lib/socket";

interface ProgressItem {
  phoneNumber: string;
  status: string;
}

export default function BulkMessagePage() {
  const [phoneNumbers, setPhoneNumbers] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<SendMessageResult[]>([]);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const [progressText, setProgressText] = useState("");

  useEffect(() => {
    getSocket();

    const unsub = onMessageProgress((data) => {
      setProgressText(`Sending ${data.index} of ${data.total}...`);
      setProgress((prev) => {
        const existing = prev.findIndex((p) => p.phoneNumber === data.phoneNumber);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = { phoneNumber: data.phoneNumber, status: data.status };
          return updated;
        }
        return [...prev, { phoneNumber: data.phoneNumber, status: data.status }];
      });
    });

    return unsub;
  }, []);

  const parsedNumbers = phoneNumbers
    .split("\n")
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setResults([]);
    setProgress([]);
    setProgressText("");

    if (parsedNumbers.length === 0) {
      setError("Please enter at least one phone number");
      return;
    }

    if (!message.trim()) {
      setError("Please enter a message");
      return;
    }

    setSending(true);

    try {
      const { data } = await api.post("/messages/send", {
        phoneNumbers: parsedNumbers,
        message: message.trim(),
      });
      setResults(data.results);
      setProgressText(
        `Completed: ${data.summary.success} sent, ${data.summary.failed} failed`
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Failed to send messages");
      } else {
        setError("Failed to send messages. Make sure WhatsApp is connected.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Messaging</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Send messages to multiple contacts at once (5-second delay between each)
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="card">
            <label htmlFor="phones" className="label">
              Phone Numbers
              <span className="ml-2 font-normal text-gray-400">
                ({parsedNumbers.length} number{parsedNumbers.length !== 1 ? "s" : ""})
              </span>
            </label>
            <textarea
              id="phones"
              value={phoneNumbers}
              onChange={(e) => setPhoneNumbers(e.target.value)}
              className="input-field min-h-[200px] resize-y font-mono text-sm"
              placeholder={"919876543210\n919876543211\n919876543212"}
              disabled={sending}
            />
            <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
              Enter one phone number per line, including country code (no + sign)
            </p>
          </div>

          <div className="card">
            <label htmlFor="message" className="label">Message</label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="input-field min-h-[150px] resize-y"
              placeholder="Hello, welcome to our service."
              disabled={sending}
            />
            <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
              {message.length} characters
            </p>
          </div>

          <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
            {sending ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Sending Messages...
              </span>
            ) : (
              "Send Messages"
            )}
          </button>
        </form>

        <div>
          {(sending || results.length > 0 || progress.length > 0) && (
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Send Progress
              </h2>

              {progressText && (
                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">{progressText}</p>
              )}

              {sending && progress.length === 0 && (
                <div className="flex items-center gap-3 py-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                  <span className="text-sm text-gray-500">Preparing to send...</span>
                </div>
              )}

              <div className="max-h-[500px] space-y-2 overflow-y-auto">
                {(results.length > 0 ? results : progress).map((item, index) => (
                  <div
                    key={`${item.phoneNumber}-${index}`}
                    className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 dark:border-gray-800"
                  >
                    <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
                      {item.phoneNumber}
                    </span>
                    <StatusBadge status={item.status as "success" | "failed" | "pending"} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {!sending && results.length === 0 && progress.length === 0 && (
            <div className="card flex flex-col items-center justify-center py-16 text-center">
              <svg className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <p className="text-gray-500 dark:text-gray-400">
                Enter phone numbers and a message, then click Send to start bulk messaging.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
