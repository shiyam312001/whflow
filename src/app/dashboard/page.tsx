"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import StatsCard from "@/components/StatsCard";
import StatusBadge from "@/components/StatusBadge";
import { AppStats, ConnectionStatus } from "@/lib/types";
import { onWhatsAppStatus } from "@/lib/socket";

export default function DashboardPage() {
  const [stats, setStats] = useState<AppStats>({
    totalMessagesSent: 0,
    totalContacts: 0,
    connectionStatus: "disconnected",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();

    const unsub = onWhatsAppStatus((status: ConnectionStatus) => {
      setStats((prev) => ({ ...prev, connectionStatus: status }));
    });

    const interval = setInterval(fetchStats, 10000);
    return () => {
      unsub();
      clearInterval(interval);
    };
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get<AppStats>("/stats");
      setStats(data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Overview of your WhatsApp messaging activity
        </p>
      </div>

      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          title="Total Messages Sent"
          value={loading ? "..." : stats.totalMessagesSent}
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          }
        />
        <StatsCard
          title="Total Contacts"
          value={loading ? "..." : stats.totalContacts}
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <StatsCard
          title="Connection Status"
          value={<StatusBadge status={stats.connectionStatus} />}
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/connect"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-brand-300 hover:bg-brand-50 dark:border-gray-700 dark:hover:border-brand-700 dark:hover:bg-brand-900/20"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Connect WhatsApp</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Scan QR code to link your account</p>
              </div>
            </Link>
            <Link
              href="/dashboard/bulk-message"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-brand-300 hover:bg-brand-50 dark:border-gray-700 dark:hover:border-brand-700 dark:hover:bg-brand-900/20"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Send Bulk Messages</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Message multiple contacts at once</p>
              </div>
            </Link>
            <Link
              href="/dashboard/logs"
              className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-brand-300 hover:bg-brand-50 dark:border-gray-700 dark:hover:border-brand-700 dark:hover:bg-brand-900/20"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">View Message Logs</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Track sent message history</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Getting Started</h2>
          <ol className="space-y-4">
            {[
              { step: 1, text: "Connect your WhatsApp by scanning the QR code" },
              { step: 2, text: "Paste phone numbers (one per line) on the Bulk Messaging page" },
              { step: 3, text: "Write your message and click Send" },
              { step: 4, text: "Monitor delivery status in Message Logs" },
            ].map(({ step, text }) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
                  {step}
                </span>
                <p className="pt-0.5 text-sm text-gray-600 dark:text-gray-400">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
