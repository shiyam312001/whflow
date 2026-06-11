import { ConnectionStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: ConnectionStatus | "success" | "failed" | "pending";
}

const styles: Record<string, string> = {
  connected: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  disconnected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  connecting: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  success: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  pending: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
};

const labels: Record<string, string> = {
  connected: "Connected",
  disconnected: "Disconnected",
  connecting: "Connecting",
  success: "Success",
  failed: "Failed",
  pending: "Pending",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
        status === "connected" || status === "success" ? "bg-green-500" :
        status === "connecting" || status === "pending" ? "bg-yellow-500 animate-pulse" :
        "bg-red-500"
      }`} />
      {labels[status]}
    </span>
  );
}
